-- TABLO. v1.8.0: tighten callable database functions and index foreign keys.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create index if not exists announcements_author_id_idx on public.announcements(author_id);
create index if not exists reports_reporter_id_idx on public.reports(reporter_id);
create index if not exists reports_song_id_idx on public.reports(song_id);
create index if not exists site_settings_updated_by_idx on public.site_settings(updated_by);
create index if not exists song_versions_created_by_idx on public.song_versions(created_by);
create index if not exists songs_current_version_id_idx on public.songs(current_version_id);
