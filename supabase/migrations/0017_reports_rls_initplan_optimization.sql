-- TABLO. v1.10.1: avoid per-row auth.uid() evaluation in the reports insert policy.
drop policy if exists reports_member_insert on public.reports;
create policy reports_member_insert on public.reports
for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.is_suspended = false
  )
);
