-- TABLO. Privacy & Security v1.0
-- Public visitors may read only public profile fields.
-- Authenticated members may read their own profile; administrators may read all profiles.
-- Public guitar sheets and public member pages remain discoverable.

drop policy if exists profiles_public_read on public.profiles;
drop policy if exists profiles_anon_public_read on public.profiles;
drop policy if exists profiles_authenticated_self_or_admin_read on public.profiles;

create policy profiles_anon_public_read
on public.profiles
for select
to anon
using (true);

create policy profiles_authenticated_self_or_admin_read
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (select private.is_admin())
);

revoke select on table public.profiles from anon;
revoke select (id, username, avatar_url, created_at, is_suspended) on table public.profiles from anon;
grant select (id, username, avatar_url, created_at) on table public.profiles to anon;
