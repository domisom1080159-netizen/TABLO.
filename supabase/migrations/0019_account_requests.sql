-- TABLO. v1.12.0-test.1: member data export/deletion requests
create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_type text not null check (request_type in ('export','delete')),
  message text check (length(message) <= 2000),
  status text not null default 'pending' check (status in ('pending','processing','completed','rejected')),
  admin_note text check (length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  handled_at timestamptz
);
create index if not exists account_requests_created_idx on public.account_requests(created_at desc);
create unique index if not exists account_requests_one_open_per_type
  on public.account_requests(user_id, request_type)
  where status in ('pending','processing');
alter table public.account_requests enable row level security;
drop policy if exists account_requests_read_own_or_admin on public.account_requests;
create policy account_requests_read_own_or_admin on public.account_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists account_requests_insert_own on public.account_requests;
create policy account_requests_insert_own on public.account_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and admin_note is null and handled_at is null);
drop policy if exists account_requests_admin_update on public.account_requests;
create policy account_requests_admin_update on public.account_requests
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
grant select, insert, update on public.account_requests to authenticated;
