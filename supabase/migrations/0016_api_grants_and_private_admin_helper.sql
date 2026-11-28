-- TABLO. v1.10.0: restore least-privilege Data API grants and move admin helper out of exposed public schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select auth.uid() is not null and exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'
  );
$function$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop policy if exists announcements_admin_delete on public.announcements;
create policy announcements_admin_delete on public.announcements for delete to authenticated using ((select private.is_admin()));
drop policy if exists announcements_admin_insert on public.announcements;
create policy announcements_admin_insert on public.announcements for insert to authenticated with check (author_id = (select auth.uid()) and (select private.is_admin()));
drop policy if exists announcements_admin_update on public.announcements;
create policy announcements_admin_update on public.announcements for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read on public.announcements for select to anon, authenticated using (is_published = true or (select private.is_admin()));

drop policy if exists profiles_admin_update on public.profiles;
drop policy if exists profiles_self_update on public.profiles;
drop policy if exists profiles_self_or_admin_update on public.profiles;
create policy profiles_self_or_admin_update on public.profiles for update to authenticated
using (id = (select auth.uid()) or (select private.is_admin()))
with check (id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists reports_admin_update on public.reports;
create policy reports_admin_update on public.reports for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists reports_reporter_read on public.reports;
create policy reports_reporter_read on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists site_settings_admin_delete on public.site_settings;
create policy site_settings_admin_delete on public.site_settings for delete to authenticated using ((select private.is_admin()));
drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert on public.site_settings for insert to authenticated with check ((select private.is_admin()) and updated_by = (select auth.uid()));
drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update on public.site_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()) and updated_by = (select auth.uid()));

drop policy if exists versions_owner_insert on public.song_versions;
create policy versions_owner_insert on public.song_versions for insert to authenticated with check (
  created_by = (select auth.uid())
  and exists (select 1 from public.songs s join public.profiles p on p.id = (select auth.uid())
    where s.id = song_versions.song_id and p.is_suspended = false
    and (s.uploader_id = (select auth.uid()) or (select private.is_admin())))
  and ((select private.is_admin()) or exists (
    select 1 from public.site_settings s where s.key = 'allow_uploads' and s.value = 'true'::jsonb))
);
drop policy if exists versions_public_read on public.song_versions;
create policy versions_public_read on public.song_versions for select to anon, authenticated using (
  exists (select 1 from public.songs s where s.id = song_versions.song_id
    and (s.status = 'published' or s.uploader_id = (select auth.uid()) or (select private.is_admin())))
);

drop policy if exists songs_member_insert on public.songs;
create policy songs_member_insert on public.songs for insert to authenticated with check (
  uploader_id = (select auth.uid())
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false)
  and ((select private.is_admin()) or exists (
    select 1 from public.site_settings s where s.key = 'allow_uploads' and s.value = 'true'::jsonb))
);
drop policy if exists songs_owner_delete on public.songs;
create policy songs_owner_delete on public.songs for delete to authenticated using (uploader_id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists songs_owner_update on public.songs;
create policy songs_owner_update on public.songs for update to authenticated using (uploader_id = (select auth.uid()) or (select private.is_admin()))
with check ((select private.is_admin()) or (uploader_id = (select auth.uid()) and exists (
  select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false)));
drop policy if exists songs_public_read on public.songs;
create policy songs_public_read on public.songs for select to anon, authenticated
using (status = 'published' or uploader_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists roles_self_read on public.user_roles;
create policy roles_self_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists sheets_owner_delete on storage.objects;
create policy sheets_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'guitar-sheets' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin())));
drop policy if exists sheets_owner_insert on storage.objects;
create policy sheets_owner_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'guitar-sheets' and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false)
  and ((select private.is_admin()) or exists (
    select 1 from public.site_settings s where s.key = 'allow_uploads' and s.value = 'true'::jsonb))
);

create or replace function public.publish_song_version(p_song_id uuid, p_file_path text default null::text,
  p_file_type text default 'text'::text, p_text_content text default null::text, p_change_note text default null::text)
returns uuid language plpgsql set search_path to 'public'
as $function$
declare v_user uuid := auth.uid(); v_owner uuid; v_next integer; v_version uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select uploader_id into v_owner from public.songs where id = p_song_id for update;
  if v_owner is null then raise exception 'Song not found'; end if;
  if v_owner <> v_user and not private.is_admin() then raise exception 'Not allowed to update this song'; end if;
  if p_file_type not in ('pdf','image','text') then raise exception 'Invalid file type'; end if;
  if p_file_type = 'text' then
    if nullif(trim(p_text_content),'') is null or p_file_path is not null then raise exception 'Text versions require text content and no file path'; end if;
  else
    if p_file_path is null or split_part(p_file_path,'/',1) <> v_user::text then raise exception 'File path must belong to the signed-in user'; end if;
  end if;
  select coalesce(max(version_number),0)+1 into v_next from public.song_versions where song_id = p_song_id;
  insert into public.song_versions(song_id,version_number,file_path,file_type,text_content,change_note,created_by)
  values (p_song_id,v_next,p_file_path,p_file_type,case when p_file_type='text' then p_text_content else null end,p_change_note,v_user)
  returning id into v_version;
  update public.songs set current_version_id = v_version, updated_at = now() where id = p_song_id;
  return v_version;
end;
$function$;

create or replace function public.restore_song_version(p_song_id uuid, p_version_id uuid)
returns void language plpgsql set search_path to 'public'
as $function$
declare v_user uuid := auth.uid(); v_owner uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select uploader_id into v_owner from public.songs where id = p_song_id for update;
  if v_owner is null then raise exception 'Song not found'; end if;
  if v_owner <> v_user and not private.is_admin() then raise exception 'Not allowed to restore this song'; end if;
  if not exists(select 1 from public.song_versions where id = p_version_id and song_id = p_song_id) then raise exception 'Version does not belong to this song'; end if;
  update public.songs set current_version_id = p_version_id, updated_at = now() where id = p_song_id;
end;
$function$;

create or replace function public.prevent_member_suspension_self_change()
returns trigger language plpgsql set search_path to 'public'
as $function$
begin
  if new.is_suspended is distinct from old.is_suspended and not private.is_admin() then
    raise exception 'Only the site administrator can change member suspension';
  end if;
  return new;
end;
$function$;

revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.prevent_member_suspension_self_change() from public, anon, authenticated;
revoke all on function public.touch_song_updated_at() from public, anon, authenticated;
revoke all on function public.validate_song_current_version() from public, anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.songs, public.song_versions, public.announcements, public.profiles, public.site_settings to anon;
grant select on public.songs, public.song_versions, public.announcements, public.profiles, public.site_settings, public.reports, public.user_roles to authenticated;
grant insert on public.songs, public.song_versions, public.reports, public.announcements, public.site_settings to authenticated;
grant update on public.profiles, public.songs, public.reports, public.announcements, public.site_settings to authenticated;
grant delete on public.songs, public.announcements, public.site_settings to authenticated;
grant execute on function public.create_song_with_first_version(text,text,text,text,text,text,text,text) to authenticated;
grant execute on function public.publish_song_version(uuid,text,text,text,text) to authenticated;
grant execute on function public.restore_song_version(uuid,uuid) to authenticated;
