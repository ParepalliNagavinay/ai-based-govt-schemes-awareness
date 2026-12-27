-- Read-only inspection. Run in the Supabase SQL Editor before the migration.
select table_schema, table_name, column_name, data_type, column_default
from information_schema.columns
where table_schema='public' and table_name in
  ('profiles','admin_access','admin_audit','admin_notifications','scheme_application_tracking','schemes')
order by table_name, ordinal_position;

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies where (schemaname='public' and tablename in
  ('profiles','admin_access','admin_audit','admin_notifications','scheme_application_tracking'))
  or (schemaname='storage' and tablename='objects')
order by schemaname, tablename, policyname;

select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('profiles','admin_access','admin_audit','admin_notifications');

select t.tgname, pg_get_triggerdef(t.oid)
from pg_trigger t where t.tgrelid='public.profiles'::regclass and not t.tgisinternal;
