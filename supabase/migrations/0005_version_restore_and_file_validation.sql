-- TABLO. v1.3: validate uploaded object ownership and support safe version restore.

-- Also validate the initial upload RPC, not only later versions.
create or replace function public.create_song_with_first_version(
  p_title text,
  p_artist text default null,
  p_genre text default null,
  p_difficulty text default null,
  p_description text default null,
  p_file_path text default null,
  p_file_type text default 'text',
  p_text_content text default null
) returns uuid
language plpgsql
security invoker
set search_path = public
as $
declare
  v_user uuid := auth.uid();
  v_song_id uuid;
  v_version_id uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if nullif(trim(p_title), '') is null or length(p_title) > 150 then raise exception 'A valid song title is required'; end if;
  if p_file_type not in ('pdf','image','text') then raise exception 'Invalid file type'; end if;
  if p_file_type = 'text' then
    if nullif(trim(p_text_content),'') is null or p_file_path is not null then
      raise exception 'Text versions require text content and no file path';
    end if;
  else
    if p_file_path is null or split_part(p_file_path,'/',1) <> v_user::text then
      raise exception 'File path must belong to the signed-in user';
    end if;
  end if;
  insert into public.songs(uploader_id,title,artist,genre,difficulty,description,status)
  values(v_user,trim(p_title),nullif(trim(p_artist),''),nullif(trim(p_genre),''),nullif(trim(p_difficulty),''),nullif(trim(p_description),''),'published')
  returning id into v_song_id;
  insert into public.song_versions(song_id,version_number,file_path,file_type,text_content,change_note,created_by)
  values(v_song_id,1,p_file_path,p_file_type,case when p_file_type='text' then p_text_content else null end,'初次上傳',v_user)
  returning id into v_version_id;
  update public.songs set current_version_id=v_version_id where id=v_song_id;
  return v_song_id;
end;
$;
revoke all on function public.create_song_with_first_version(text,text,text,text,text,text,text,text) from public;
grant execute on function public.create_song_with_first_version(text,text,text,text,text,text,text,text) to authenticated;



create or replace function public.publish_song_version(
  p_song_id uuid,
  p_file_path text default null,
  p_file_type text default 'text',
  p_text_content text default null,
  p_change_note text default null
) returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
  v_next integer;
  v_version uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select uploader_id into v_owner from public.songs where id = p_song_id for update;
  if v_owner is null then raise exception 'Song not found'; end if;
  if v_owner <> v_user and not public.is_admin() then raise exception 'Not allowed to update this song'; end if;
  if p_file_type not in ('pdf','image','text') then raise exception 'Invalid file type'; end if;
  if p_file_type = 'text' then
    if nullif(trim(p_text_content),'') is null or p_file_path is not null then
      raise exception 'Text versions require text content and no file path';
    end if;
  else
    if p_file_path is null or split_part(p_file_path,'/',1) <> v_user::text then
      raise exception 'File path must belong to the signed-in user';
    end if;
  end if;
  select coalesce(max(version_number),0)+1 into v_next
  from public.song_versions where song_id=p_song_id;
  insert into public.song_versions(song_id,version_number,file_path,file_type,text_content,change_note,created_by)
  values(p_song_id,v_next,p_file_path,p_file_type,case when p_file_type='text' then p_text_content else null end,p_change_note,v_user)
  returning id into v_version;
  update public.songs set current_version_id=v_version,updated_at=now() where id=p_song_id;
  return v_version;
end;
$$;
revoke all on function public.publish_song_version(uuid,text,text,text,text) from public;
grant execute on function public.publish_song_version(uuid,text,text,text,text) to authenticated;

create or replace function public.restore_song_version(
  p_song_id uuid,
  p_version_id uuid
) returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_owner uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select uploader_id into v_owner from public.songs where id=p_song_id for update;
  if v_owner is null then raise exception 'Song not found'; end if;
  if v_owner <> v_user and not public.is_admin() then raise exception 'Not allowed to restore this song'; end if;
  if not exists(select 1 from public.song_versions where id=p_version_id and song_id=p_song_id) then
    raise exception 'Version does not belong to this song';
  end if;
  update public.songs set current_version_id=p_version_id,updated_at=now() where id=p_song_id;
end;
$$;
revoke all on function public.restore_song_version(uuid,uuid) from public;
grant execute on function public.restore_song_version(uuid,uuid) to authenticated;
