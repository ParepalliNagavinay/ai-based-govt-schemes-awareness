-- Run as the project owner in the Supabase SQL Editor.
-- Only the project owner can manage this list.
create table if not exists public.approved_admin_emails (
  email text primary key check (email = lower(trim(email)) and length(email) > 3)
);
alter table public.approved_admin_emails enable row level security;
revoke all on public.approved_admin_emails from public, anon, authenticated;

-- Prevent browser clients from assigning themselves the admin role.
create or replace function public.protect_profile_role()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.role::text = 'admin' then
    raise exception 'Administrator accounts must be approved after registration';
  end if;
  if current_user not in ('postgres', 'supabase_admin', 'service_role') then
    if tg_op = 'INSERT' then
      if new.role::text = 'admin' then
        raise exception 'Administrator role is managed by the project owner';
      end if;
    elsif new.role is distinct from old.role then
      raise exception 'Role changes are managed by the project owner';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before insert or update on public.profiles
for each row execute function public.protect_profile_role();

-- An authenticated user can claim admin only for their verified, approved email.
create or replace function public.claim_approved_admin()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  verified_email text;
begin
  if auth.uid() is null then return false; end if;
  select lower(u.email) into verified_email
    from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null;
  if verified_email is null or not exists (
    select 1 from public.approved_admin_emails a where a.email = verified_email
  ) then return false; end if;
  update public.profiles set role = 'admin' where id = auth.uid();
  return found;
end;
$$;
revoke all on function public.claim_approved_admin() from public, anon;
grant execute on function public.claim_approved_admin() to authenticated;

-- Add approved emails separately, for example
-- insert into public.approved_admin_emails(email) values ('admin@example.com')
-- on conflict do nothing;
