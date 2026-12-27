-- Run in the Supabase SQL Editor as the project owner after reviewing existing
-- profiles and storage policies. This migration does not promote existing users.
begin;
-- Disable the earlier email-allowlist promotion endpoint if installed.
do $$ begin
  if to_regprocedure('public.claim_approved_admin()') is not null then
    execute 'revoke all on function public.claim_approved_admin() from public, anon, authenticated';
  end if;
end $$;
create table if not exists public.admin_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  requested_role text not null default 'admin' check (requested_role = 'admin'),
  level text not null default 'admin' check (level in ('admin','super_admin')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended','revoked')),
  permissions text[] not null default '{}',
  requested_at timestamptz not null default now(),
  approved_by uuid, approved_at timestamptz,
  rejected_by uuid, rejected_at timestamptz, rejection_reason text
);
create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid, target_id uuid not null, action text not null,
  previous_state jsonb, new_state jsonb, created_at timestamptz not null default now()
);
create table if not exists public.admin_notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  message text not null, read_at timestamptz, created_at timestamptz not null default now()
);
-- Self-reported tracking only. Government applications remain on official portals.
create table if not exists public.scheme_application_tracking (
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id bigint not null check (scheme_id > 0),
  tracked_at timestamptz not null default now(),
  primary key(user_id,scheme_id)
);
alter table public.admin_access enable row level security;
alter table public.admin_audit enable row level security;
alter table public.admin_notifications enable row level security;
alter table public.scheme_application_tracking enable row level security;
-- All access is through the narrowly scoped functions below.
revoke all on public.admin_access, public.admin_audit, public.admin_notifications from public, anon, authenticated;
revoke all on public.scheme_application_tracking from public, anon, authenticated;

-- Profile edits must never grant privileges, even if an older permissive
-- profile policy exists. Administrative changes use owner-executed functions.
create or replace function public.protect_profile_role()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op='INSERT' then
    if new.role::text='admin' then raise exception 'Admin role requires approval'; end if;
  elsif new.role is distinct from old.role and current_user not in ('postgres','supabase_admin','service_role') then
    raise exception 'Role changes require approval';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before insert or update on public.profiles
  for each row execute function public.protect_profile_role();
alter table public.profiles enable row level security;
drop policy if exists "profile owner update restriction" on public.profiles;
create policy "profile owner update restriction" on public.profiles as restrictive
  for update to authenticated using (id=auth.uid()) with check (id=auth.uid());

create or replace function public.track_scheme_application(p_scheme_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_scheme_id is null or p_scheme_id < 1 then
    raise exception 'Authenticated account and scheme ID required' using errcode='42501';
  end if;
  insert into public.scheme_application_tracking(user_id,scheme_id) values(auth.uid(),p_scheme_id)
    on conflict do nothing;
end;
$$;
create or replace function public.admin_application_list()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.admin_has_permission('applications.read') then
    raise exception 'Application access required' using errcode='42501';
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.tracked_at desc),'[]'::jsonb)
    from (select t.*,u.email from public.scheme_application_tracking t
      join auth.users u on u.id=t.user_id order by t.tracked_at desc limit 500) x);
end;
$$;

create or replace function public.admin_has_permission(p text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admin_access a where a.user_id = auth.uid()
    and a.status = 'approved' and (a.level = 'super_admin' or p = any(a.permissions)));
$$;
create or replace function public.admin_my_access()
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(a) from public.admin_access a where a.user_id = auth.uid();
$$;
create or replace function public.request_admin_access()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.admin_access; s uuid;
begin
  if auth.uid() is null or not exists(select 1 from auth.users u where u.id = auth.uid()
      and u.email_confirmed_at is not null) then
    raise exception 'A verified account is required' using errcode = '42501';
  end if;
  insert into public.admin_access(user_id) values(auth.uid()) on conflict do nothing;
  if found then
    insert into public.admin_audit(actor_id,target_id,action,new_state)
      values(auth.uid(),auth.uid(),'request', '{"status":"pending"}');
    for s in select user_id from public.admin_access where level='super_admin' and status='approved' loop
      insert into public.admin_notifications(recipient_id,message) values(s,'New administrator access request');
    end loop;
  end if;
  select * into a from public.admin_access where user_id=auth.uid();
  return to_jsonb(a);
end;
$$;

create or replace function public.admin_change_access(target uuid, action text, reason text default null,
  assigned_permissions text[] default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare old_a public.admin_access; new_a public.admin_access; allowed text[] :=
  array['schemes.read','schemes.write','users.read','analytics.read','applications.read','settings.read'];
begin
  perform pg_advisory_xact_lock(72481933);
  if not public.admin_has_permission('admin.manage') then
    raise exception 'Super administrator access required' using errcode='42501';
  end if;
  if target = auth.uid() then raise exception 'You cannot change your own access'; end if;
  -- Serialize permission changes, including the last-super-admin check.
  select * into old_a from public.admin_access where user_id=target for update;
  if not found then raise exception 'Request not found'; end if;
  if action in ('approve','permissions') and assigned_permissions is not null
      and not (assigned_permissions <@ allowed) then raise exception 'Invalid permissions'; end if;
  if action='approve' and old_a.status='pending' then
    update public.admin_access set status='approved', approved_by=auth.uid(), approved_at=now(),
      permissions=coalesce(assigned_permissions,array['schemes.read','analytics.read','users.read'])
      where user_id=target;
  elsif action='reject' and old_a.status='pending' then
    update public.admin_access set status='rejected', rejected_by=auth.uid(), rejected_at=now(),
      rejection_reason=left(reason,1000) where user_id=target;
  elsif action='suspend' and old_a.status='approved' then
    update public.admin_access set status='suspended' where user_id=target;
  elsif action='reactivate' and old_a.status='suspended' then
    update public.admin_access set status='approved' where user_id=target;
  elsif action='revoke' and old_a.status in ('approved','suspended') then
    update public.admin_access set status='revoked' where user_id=target;
  elsif action='permissions' and old_a.status='approved' and old_a.level='admin'
        and assigned_permissions is not null then
    update public.admin_access set permissions=assigned_permissions where user_id=target;
  elsif action='promote' and old_a.status='approved' and old_a.level='admin' then
    update public.admin_access set level='super_admin' where user_id=target;
  elsif action='demote' and old_a.status='approved' and old_a.level='super_admin' then
    update public.admin_access set level='admin', permissions=array['schemes.read','analytics.read','users.read']
      where user_id=target;
  else raise exception 'Action is unavailable for this status'; end if;
  select * into new_a from public.admin_access where user_id=target;
  if old_a.level='super_admin' and old_a.status='approved'
     and (new_a.status <> 'approved' or new_a.level <> 'super_admin')
     and not exists(select 1 from public.admin_access where level='super_admin' and status='approved') then
    raise exception 'The last super administrator cannot be removed';
  end if;
  if new_a.status='approved' then
    update public.profiles set role='admin' where id=target;
  else
    update public.profiles set role='citizen' where id=target;
  end if;
  insert into public.admin_audit(actor_id,target_id,action,previous_state,new_state)
    values(auth.uid(),target,action,to_jsonb(old_a),to_jsonb(new_a));
  insert into public.admin_notifications(recipient_id,message)
    values(target,case action when 'approve' then 'Administrator request approved'
      when 'reject' then 'Administrator request rejected' when 'suspend' then 'Administrator access suspended'
      when 'reactivate' then 'Administrator access reactivated' when 'revoke' then 'Administrator privileges revoked'
      when 'promote' then 'Promoted to Super Admin' when 'demote' then 'Super Admin privileges removed'
      else 'Administrator permissions updated' end);
  return to_jsonb(new_a);
end;
$$;

create or replace function public.admin_directory()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not public.admin_has_permission('admin.manage') then
    raise exception 'Super administrator access required' using errcode='42501';
  end if;
  select coalesce(jsonb_agg(to_jsonb(a) || jsonb_build_object(
    'full_name',p.full_name,'email',u.email,'registered_at',u.created_at,'last_login',u.last_sign_in_at)
    order by a.requested_at desc),'[]'::jsonb) into result
  from public.admin_access a join auth.users u on u.id=a.user_id
    left join public.profiles p on p.id=a.user_id;
  return result;
end;
$$;
create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  if not public.admin_has_permission('analytics.read') and not public.admin_has_permission('admin.manage') then
    raise exception 'Analytics access required' using errcode='42501';
  end if;
  select jsonb_build_object(
    'users',(select count(*) from auth.users),
    'admins',(select count(*) from public.admin_access where status='approved'),
    'pending',(select count(*) from public.admin_access where status='pending'),
    'approved',(select count(*) from public.admin_access where status='approved'),
    'rejected',(select count(*) from public.admin_access where status='rejected'),
    'registrations',(select coalesce(jsonb_agg(to_jsonb(r) order by r.day),'[]'::jsonb)
      from (select date_trunc('day',created_at)::date as day,count(*) as count
        from auth.users where created_at >= now()-interval '30 days' group by 1) r),
    'requests',(select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb)
      from (select status,count(*) as count from public.admin_access group by status) r)
  ) into result;
  return result;
end;
$$;
create or replace function public.admin_activity()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.admin_has_permission('admin.manage') then
    raise exception 'Super administrator access required' using errcode='42501';
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]'::jsonb)
    from (select * from public.admin_audit order by id desc limit 500) x);
end;
$$;
create or replace function public.my_admin_notifications(mark_read boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if mark_read then update public.admin_notifications set read_at=now()
    where recipient_id=auth.uid() and read_at is null; end if;
  return (select coalesce(jsonb_agg(to_jsonb(n) order by n.id desc),'[]'::jsonb)
    from (select * from public.admin_notifications where recipient_id=auth.uid() order by id desc limit 100) n);
end;
$$;
create or replace function public.admin_users_directory()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.admin_has_permission('users.read') then
    raise exception 'User directory access required' using errcode='42501';
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc),'[]'::jsonb)
    from (select u.id,u.email,u.created_at,u.last_sign_in_at,p.full_name
      from auth.users u left join public.profiles p on p.id=u.id) x);
end;
$$;
create or replace function public.update_my_admin_profile(new_full_name text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.admin_has_permission('settings.read') then
    raise exception 'Profile editing permission required' using errcode='42501';
  end if;
  if coalesce(length(trim(new_full_name)),0) not between 1 and 120 then raise exception 'Invalid name'; end if;
  update public.profiles set full_name=trim(new_full_name) where id=auth.uid();
end;
$$;

-- Owner-only, one-time bootstrap. Supply an existing verified user's UUID.
create or replace function public.bootstrap_first_super_admin(target uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(72481933);
  if exists(select 1 from public.admin_access where level='super_admin') then
    raise exception 'Super administrator already bootstrapped';
  end if;
  if not exists(select 1 from auth.users where id=target and email_confirmed_at is not null) then
    raise exception 'Verified user required';
  end if;
  insert into public.admin_access(user_id,level,status,approved_at)
    values(target,'super_admin','approved',now())
    on conflict(user_id) do update set level='super_admin',status='approved',approved_at=now();
  insert into public.admin_audit(target_id,action,new_state)
    values(target,'bootstrap','{"level":"super_admin","status":"approved"}');
  update public.profiles set role='admin' where id=target;
end;
$$;
revoke all on function public.bootstrap_first_super_admin(uuid) from public, anon, authenticated;
revoke all on function public.admin_has_permission(text), public.admin_my_access(),
  public.request_admin_access(), public.admin_change_access(uuid,text,text,text[]),
  public.admin_directory(), public.admin_overview(), public.admin_activity(),
  public.my_admin_notifications(boolean), public.admin_users_directory(), public.update_my_admin_profile(text),
  public.track_scheme_application(bigint), public.admin_application_list() from public, anon;
grant execute on function public.admin_has_permission(text), public.admin_my_access(),
  public.request_admin_access(), public.admin_change_access(uuid,text,text,text[]),
  public.admin_directory(), public.admin_overview(), public.admin_activity(),
  public.my_admin_notifications(boolean), public.admin_users_directory(), public.update_my_admin_profile(text),
  public.track_scheme_application(bigint), public.admin_application_list() to authenticated;

-- Replace the earlier profile-role-based Storage policies with permission checks.
drop policy if exists "scheme assets admin insert" on storage.objects;
drop policy if exists "scheme assets admin delete" on storage.objects;
drop policy if exists "scheme assets admin select" on storage.objects;
create policy "scheme assets admin insert" on storage.objects for insert to authenticated
  with check (bucket_id='scheme-assets' and (storage.foldername(name))[1] in ('andhra-pradesh','telangana')
    and public.admin_has_permission('schemes.write'));
create policy "scheme assets admin delete" on storage.objects for delete to authenticated
  using (bucket_id='scheme-assets' and (storage.foldername(name))[1] in ('andhra-pradesh','telangana')
    and public.admin_has_permission('schemes.write'));
create policy "scheme assets admin select" on storage.objects for select to authenticated
  using (bucket_id='scheme-assets' and (storage.foldername(name))[1] in ('andhra-pradesh','telangana')
    and public.admin_has_permission('schemes.write'));
notify pgrst, 'reload schema';
commit;

-- Run only for the verified project-owner account shown in Supabase Auth.
SELECT public.bootstrap_first_super_admin('47760e38-3f98-4011-bdc6-a7d2a172b39c'::uuid);
