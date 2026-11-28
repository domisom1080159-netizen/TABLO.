-- TABLO. v1.12.0-test.1: safe account deletion referential actions
alter table public.songs drop constraint if exists songs_uploader_id_fkey;
alter table public.songs add constraint songs_uploader_id_fkey
  foreign key (uploader_id) references auth.users(id) on delete cascade;

alter table public.song_versions alter column created_by drop not null;
alter table public.song_versions drop constraint if exists song_versions_created_by_fkey;
alter table public.song_versions add constraint song_versions_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

alter table public.announcements alter column author_id drop not null;
alter table public.announcements drop constraint if exists announcements_author_id_fkey;
alter table public.announcements add constraint announcements_author_id_fkey
  foreign key (author_id) references auth.users(id) on delete set null;

alter table public.reports drop constraint if exists reports_reporter_id_fkey;
alter table public.reports add constraint reports_reporter_id_fkey
  foreign key (reporter_id) references auth.users(id) on delete set null;

alter table public.site_settings drop constraint if exists site_settings_updated_by_fkey;
alter table public.site_settings add constraint site_settings_updated_by_fkey
  foreign key (updated_by) references auth.users(id) on delete set null;
