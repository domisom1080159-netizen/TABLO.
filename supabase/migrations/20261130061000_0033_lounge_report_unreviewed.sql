-- Allow reports against newly published but not yet reviewed messages.
drop policy if exists "members can submit own chat reports" on public.chat_reports;
create policy "members can submit own chat reports" on public.chat_reports
for insert to authenticated
with check (
  reporter_user_id = (select auth.uid())
  and status = 'pending'
  and handled_by is null
  and handled_at is null
  and exists (
    select 1 from public.chat_messages m
    where m.id = message_id and m.status in ('pending','approved')
  )
);
