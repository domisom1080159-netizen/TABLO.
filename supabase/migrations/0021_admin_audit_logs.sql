-- TABLO. v1.12.0-test.1: immutable administrator audit trail
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_table text not null,
  entity_key text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_created_idx on public.admin_audit_logs(created_at desc);
create index if not exists admin_audit_actor_idx on public.admin_audit_logs(actor_id,created_at desc);
alter table public.admin_audit_logs enable row level security;
drop policy if exists admin_audit_admin_read on public.admin_audit_logs;
create policy admin_audit_admin_read on public.admin_audit_logs
  for select to authenticated using ((select private.is_admin()));
grant select on public.admin_audit_logs to authenticated;

create or replace function private.capture_admin_audit()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public, auth, private
as $$
declare v_old jsonb; v_new jsonb; v_key text;
begin
  if auth.uid() is null or not private.is_admin() then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;
  if tg_op in ('UPDATE','DELETE') then v_old := to_jsonb(old); end if;
  if tg_op in ('INSERT','UPDATE') then v_new := to_jsonb(new); end if;
  v_key := coalesce(v_new->>'id',v_new->>'user_id',v_new->>'key',v_old->>'id',v_old->>'user_id',v_old->>'key');
  insert into public.admin_audit_logs(actor_id,action,entity_table,entity_key,before_data,after_data)
  values(auth.uid(),lower(tg_op),tg_table_name,v_key,v_old,v_new);
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;
revoke all on function private.capture_admin_audit() from public, anon, authenticated;

drop trigger if exists audit_songs_admin on public.songs;
create trigger audit_songs_admin after insert or update or delete on public.songs for each row execute function private.capture_admin_audit();
drop trigger if exists audit_reports_admin on public.reports;
create trigger audit_reports_admin after insert or update or delete on public.reports for each row execute function private.capture_admin_audit();
drop trigger if exists audit_announcements_admin on public.announcements;
create trigger audit_announcements_admin after insert or update or delete on public.announcements for each row execute function private.capture_admin_audit();
drop trigger if exists audit_site_settings_admin on public.site_settings;
create trigger audit_site_settings_admin after insert or update or delete on public.site_settings for each row execute function private.capture_admin_audit();
drop trigger if exists audit_account_requests_admin on public.account_requests;
create trigger audit_account_requests_admin after insert or update or delete on public.account_requests for each row execute function private.capture_admin_audit();
drop trigger if exists audit_profiles_admin on public.profiles;
create trigger audit_profiles_admin after update on public.profiles for each row execute function private.capture_admin_audit();
