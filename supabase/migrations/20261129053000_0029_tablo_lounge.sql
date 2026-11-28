-- TABLO. Lounge: member posts are private until an admin approves them.
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 24),
  content text not null check (char_length(btrim(content)) between 2 and 800),
  status text not null default 'pending' check (status in ('pending','approved','rejected','hidden')),
  moderated_by uuid references auth.users(id) on delete set null,
  moderated_at timestamptz,
  moderation_note text,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_public_feed_idx
  on public.chat_messages (created_at desc) where status = 'approved';
create index if not exists chat_messages_author_idx
  on public.chat_messages (user_id, created_at desc);

alter table public.chat_messages enable row level security;

grant select on public.chat_messages to anon, authenticated;
grant insert, update on public.chat_messages to authenticated;

drop policy if exists "chat messages readable by public and author" on public.chat_messages;
create policy "chat messages readable by public and author"
  on public.chat_messages for select
  to anon, authenticated
  using (
    status = 'approved'
    or (select auth.uid()) = user_id
    or exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'admin'
    )
  );

drop policy if exists "members can submit pending chat messages" on public.chat_messages;
create policy "members can submit pending chat messages"
  on public.chat_messages for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and moderated_by is null
    and moderated_at is null
    and moderation_note is null
  );

drop policy if exists "admins can moderate chat messages" on public.chat_messages;
create policy "admins can moderate chat messages"
  on public.chat_messages for update
  to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'admin'
    )
  );

-- Realtime is optional for the first release; add the table only when not already published.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'chat_messages'
     ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
