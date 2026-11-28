-- TABLO. v1.6: enforce the upload pause at the database/storage policy layer.
drop policy if exists songs_member_insert on public.songs;
create policy songs_member_insert on public.songs for insert to authenticated
with check(uploader_id=auth.uid()
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false)
  and (public.is_admin() or exists(select 1 from public.site_settings s where s.key='allow_uploads' and s.value='true'::jsonb))
);

drop policy if exists versions_owner_insert on public.song_versions;
create policy versions_owner_insert on public.song_versions for insert to authenticated
with check(created_by=auth.uid()
  and exists(
    select 1 from public.songs s
    join public.profiles p on p.id=auth.uid()
    where s.id=song_id and p.is_suspended=false
      and (s.uploader_id=auth.uid() or public.is_admin())
  )
  and (public.is_admin() or exists(select 1 from public.site_settings s where s.key='allow_uploads' and s.value='true'::jsonb))
);

drop policy if exists sheets_owner_insert on storage.objects;
create policy sheets_owner_insert on storage.objects for insert to authenticated
with check(bucket_id='guitar-sheets'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false)
  and (public.is_admin() or exists(select 1 from public.site_settings s where s.key='allow_uploads' and s.value='true'::jsonb))
);
