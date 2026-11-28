-- TABLO. v1.1: atomic version publishing and updated timestamps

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
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  select uploader_id into v_owner from public.songs where id = p_song_id for update;
  if v_owner is null then raise exception 'Song not found'; end if;
  if v_owner <> v_user and not public.is_admin() then
    raise exception 'Not allowed to update this song';
  end if;
  if p_file_type not in ('pdf','image','text') then
    raise exception 'Invalid file type';
  end if;
  if p_file_path is null and nullif(trim(p_text_content),'') is null then
    raise exception 'A file or text content is required';
  end if;
  select coalesce(max(version_number),0)+1 into v_next
  from public.song_versions where song_id=p_song_id;
  insert into public.song_versions(song_id,version_number,file_path,file_type,text_content,change_note,created_by)
  values(p_song_id,v_next,p_file_path,p_file_type,p_text_content,p_change_note,v_user)
  returning id into v_version;
  update public.songs set current_version_id=v_version, updated_at=now() where id=p_song_id;
  return v_version;
end;
$$;
revoke all on function public.publish_song_version(uuid,text,text,text,text) from public;
grant execute on function public.publish_song_version(uuid,text,text,text,text) to authenticated;

create or replace function public.touch_song_updated_at()
returns trigger language plpgsql set search_path=public as $$
begin new.updated_at=now(); return new; end; $$;
drop trigger if exists songs_touch_updated_at on public.songs;
create trigger songs_touch_updated_at before update on public.songs
for each row execute function public.touch_song_updated_at();

-- Prevent setting a song's current version to a version belonging to another song.
create or replace function public.validate_song_current_version()
returns trigger language plpgsql set search_path=public as $$
begin
  if new.current_version_id is not null and not exists(
    select 1 from public.song_versions v where v.id=new.current_version_id and v.song_id=new.id
  ) then raise exception 'Current version must belong to this song'; end if;
  return new;
end; $$;
drop trigger if exists songs_validate_current_version on public.songs;
create trigger songs_validate_current_version before insert or update of current_version_id on public.songs
for each row execute function public.validate_song_current_version();
