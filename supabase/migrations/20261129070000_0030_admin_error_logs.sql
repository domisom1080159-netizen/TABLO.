-- Private runtime error reports for administrators.
create table if not exists public.app_error_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  route text not null default '/',
  message text not null check (char_length(message) between 1 and 2000),
  stack text,
  source text not null default 'client' check (source in ('client','server','api')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null,
  resolution_note text
);
create index if not exists app_error_logs_created_idx on public.app_error_logs(created_at desc);
create index if not exists app_error_logs_open_idx on public.app_error_logs(created_at desc) where resolved_at is null;
alter table public.app_error_logs enable row level security;
grant select, insert, update on public.app_error_logs to authenticated;
drop policy if exists app_error_logs_admin_read on public.app_error_logs;
create policy app_error_logs_admin_read on public.app_error_logs for select to authenticated
using ((select private.is_admin()));
drop policy if exists app_error_logs_admin_update on public.app_error_logs;
create policy app_error_logs_admin_update on public.app_error_logs for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists app_error_logs_member_insert on public.app_error_logs;
create policy app_error_logs_member_insert on public.app_error_logs for insert to authenticated
with check ((select auth.uid()) = user_id);
