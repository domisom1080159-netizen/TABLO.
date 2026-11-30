-- TABLO. Privacy & Security v1.0
-- Guitar sheet files are no longer directly public at the bucket level.
-- Only files attached to published songs (or owned by the signed-in uploader/admin)
-- can be read and used to create short-lived signed download URLs.

drop policy if exists sheets_public_read on storage.objects;
drop policy if exists sheets_published_or_owner_read on storage.objects;

create policy sheets_published_or_owner_read
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'guitar-sheets'
  and exists (
    select 1
    from public.song_versions v
    join public.songs s on s.id = v.song_id
    where v.file_path = name
      and (
        s.status = 'published'
        or s.uploader_id = (select auth.uid())
        or (select private.is_admin())
      )
  )
);

update storage.buckets
set public = false
where id = 'guitar-sheets';
