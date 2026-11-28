-- TABLO. v1.4: public site settings with admin-only writes.
create table if not exists public.site_settings (
  key text primary key check(length(key) between 1 and 80),
  value jsonb not null,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select to anon,authenticated using(true);
drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert on public.site_settings for insert to authenticated with check(public.is_admin() and updated_by=auth.uid());
drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update on public.site_settings for update to authenticated using(public.is_admin()) with check(public.is_admin() and updated_by=auth.uid());
drop policy if exists site_settings_admin_delete on public.site_settings;
create policy site_settings_admin_delete on public.site_settings for delete to authenticated using(public.is_admin());
insert into public.site_settings(key,value) values
 ('allow_uploads','true'::jsonb)
on conflict(key) do nothing;
