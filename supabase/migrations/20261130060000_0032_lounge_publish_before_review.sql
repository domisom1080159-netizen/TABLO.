-- Publish Lounge posts immediately as unreviewed; public can see pending posts.
drop policy if exists "chat messages readable by public and author" on public.chat_messages;
create policy "chat messages readable by public and author"
  on public.chat_messages for select
  to anon, authenticated
  using (
    status in ('pending','approved')
    or (select auth.uid()) = user_id
    or exists (
      select 1 from public.user_roles
      where user_id = (select auth.uid()) and role = 'admin'
    )
  );
-- Keep the insert status as pending: pending now means published but not yet manually reviewed.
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
