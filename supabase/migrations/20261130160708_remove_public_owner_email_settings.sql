-- TABLO. Privacy & Security v1.0
-- Do not publish the site owner's personal email through site_settings.
-- Contact and copyright requests are routed through the in-site feedback form.

drop policy if exists site_settings_public_read on public.site_settings;
drop policy if exists site_settings_anon_public_read on public.site_settings;
drop policy if exists site_settings_authenticated_public_or_admin_read on public.site_settings;

create policy site_settings_anon_public_read
on public.site_settings
for select
to anon
using (key = 'allow_uploads');

create policy site_settings_authenticated_public_or_admin_read
on public.site_settings
for select
to authenticated
using (
  key = 'allow_uploads'
  or (select private.is_admin())
);

delete from public.site_settings
where key in ('contact_email', 'copyright_email');
