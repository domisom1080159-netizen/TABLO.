-- TABLO. v1.12.0-test.1: prevent duplicate active reports by the same member
create unique index if not exists reports_one_open_per_member_per_song
on public.reports(song_id,reporter_id)
where reporter_id is not null and status in ('pending','reviewed');
