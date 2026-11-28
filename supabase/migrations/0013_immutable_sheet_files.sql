-- TABLO. v1.7: uploaded sheet objects are immutable after creation.
-- Replacements must create a new song_versions row with a fresh object path.
drop policy if exists sheets_owner_update on storage.objects;
