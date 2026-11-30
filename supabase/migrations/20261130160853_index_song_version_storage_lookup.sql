-- TABLO. Privacy & Security v1.0
-- Supports the storage.objects read policy that resolves a storage object
-- to its song version before allowing a signed download URL.
create index if not exists song_versions_file_path_idx
on public.song_versions (file_path)
where file_path is not null;
