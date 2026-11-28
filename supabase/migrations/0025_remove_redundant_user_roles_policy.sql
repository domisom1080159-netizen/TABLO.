-- The self-read policy already includes administrators. Remove the duplicate
-- administrator SELECT policy to avoid evaluating two permissive policies.
drop policy if exists roles_admin_read on public.user_roles;
