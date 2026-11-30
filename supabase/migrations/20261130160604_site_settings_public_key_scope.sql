-- TABLO. Privacy & Security v1.0
-- Expose only explicitly public site settings and their public fields.
-- Contact and copyright emails remain public because the site intentionally displays them.

drop policy if exists site_settings_public_read on public.site_settings;
drop policy if exists site_settings_anon_public_read on public.site_settings;
drop policy if exists site_settings_authenticated_public_or_admin_read on public.site_settings;

create policy site_settings_anon_public_read
on public.site_settings
for select
to anon
using (key in ('allow_uploads', 'contact_email', 'copyright_email'));

create policy site_settings_authenticated_public_or_admin_read
on public.site_settings
for select
to authenticated
using (
  key in ('allow_uploads', 'contact_email', 'copyright_email')
  or (select private.is_admin())
);

revoke select on table public.site_settings from anon, authenticated;
revoke select (key, value, updated_by, updated_at) on table public.site_settings from anon, authenticated;
grant select (key, value) on table public.site_settings to anon, authenticated;
