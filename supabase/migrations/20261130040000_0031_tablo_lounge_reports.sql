-- TABLO Lounge: manual report queue for approved community messages.
create table if not exists public.chat_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('spam','harassment','hate','privacy','copyright','other')),
  details text check (details is null or char_length(details) <= 800),
  status text not null default 'pending' check (status in ('pending','resolved','dismissed')),
  handled_by uuid references auth.users(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chat_reports_one_per_member unique(message_id, reporter_user_id)
);
create index if not exists chat_reports_pending_idx on public.chat_reports(created_at desc) where status='pending';
alter table public.chat_reports enable row level security;
grant select, insert, update on public.chat_reports to authenticated;
drop policy if exists "members can submit own chat reports" on public.chat_reports;
create policy "members can submit own chat reports" on public.chat_reports
for insert to authenticated
with check (
  reporter_user_id = (select auth.uid())
  and status = 'pending'
  and handled_by is null
  and handled_at is null
  and exists (select 1 from public.chat_messages m where m.id = message_id and m.status = 'approved')
);
drop policy if exists "admins can read chat reports" on public.chat_reports;
create policy "admins can read chat reports" on public.chat_reports
for select to authenticated
using (exists (select 1 from public.user_roles r where r.user_id=(select auth.uid()) and r.role='admin'));
drop policy if exists "admins can update chat reports" on public.chat_reports;
create policy "admins can update chat reports" on public.chat_reports
for update to authenticated
using (exists (select 1 from public.user_roles r where r.user_id=(select auth.uid()) and r.role='admin'))
with check (exists (select 1 from public.user_roles r where r.user_id=(select auth.uid()) and r.role='admin'));
