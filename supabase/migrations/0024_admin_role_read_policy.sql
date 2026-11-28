-- TABLO. v1.12.0-test.1: administrators can view role assignments, but never write them
drop policy if exists roles_admin_read on public.user_roles;
create policy roles_admin_read on public.user_roles
for select to authenticated using ((select private.is_admin()));
