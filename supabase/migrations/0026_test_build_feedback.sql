-- TABLO. v1.12.0-test.4
-- Mark every existing release note as a test build and add a private feedback inbox.
update public.announcements
set version = case
  when version ~ '-test\\.[0-9]+$' then version
  else version || '-test.1'
end,
updated_at = now()
where version !~ '-test\\.[0-9]+$';

create table if not exists public.feedback_messages (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('功能建議','錯誤回報','樂譜問題','合作洽詢','其他')),
  name text check (name is null or char_length(name) <= 80),
  email text check (email is null or char_length(email) <= 254),
  message text not null check (char_length(message) between 5 and 4000),
  created_at timestamptz not null default now()
);
alter table public.feedback_messages enable row level security;
drop policy if exists feedback_public_submit on public.feedback_messages;
create policy feedback_public_submit on public.feedback_messages
  for insert to anon, authenticated
  with check (
    char_length(message) between 5 and 4000
    and (name is null or char_length(name) <= 80)
    and (email is null or char_length(email) <= 254)
  );
drop policy if exists feedback_admin_read on public.feedback_messages;
create policy feedback_admin_read on public.feedback_messages
  for select to authenticated
  using ((select private.is_admin()));
revoke all on public.feedback_messages from public;
grant insert on public.feedback_messages to anon, authenticated;
grant select on public.feedback_messages to authenticated;
