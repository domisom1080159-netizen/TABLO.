-- TABLO. v1.2: create a song and its first version in one transaction.
-- Apply after 0001_tablo.sql and 0002_version_updates.sql.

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
as $$
declare
  v_user uuid := auth.uid();
  v_song_id uuid;
  v_version_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  if nullif(trim(p_title), '') is null or length(p_title) > 150 then
    raise exception 'A valid song title is required';
  end if;
  if p_file_type not in ('pdf', 'image', 'text') then
    raise exception 'Invalid file type';
  end if;
  if p_file_type in ('pdf', 'image') and p_file_path is null then
    raise exception 'A file is required for PDF or image versions';
  end if;
  if p_file_type = 'text' and nullif(trim(p_text_content), '') is null then
    raise exception 'Text content is required for text versions';
  end if;
  if p_file_type <> 'text' and p_file_path is null then
    raise exception 'A file path is required';
  end if;

  insert into public.songs (
    uploader_id, title, artist, genre, difficulty, description, status
  ) values (
    v_user, trim(p_title), nullif(trim(p_artist), ''),
    nullif(trim(p_genre), ''), nullif(trim(p_difficulty), ''),
    nullif(trim(p_description), ''), 'published'
  )
  returning id into v_song_id;

  insert into public.song_versions (
    song_id, version_number, file_path, file_type, text_content,
    change_note, created_by
  ) values (
    v_song_id, 1, p_file_path, p_file_type,
    case when p_file_type = 'text' then p_text_content else null end,
    '初次上傳', v_user
  )
  returning id into v_version_id;

  update public.songs
  set current_version_id = v_version_id
  where id = v_song_id;

  return v_song_id;
end;
$$;

revoke all on function public.create_song_with_first_version(text,text,text,text,text,text,text,text) from public;
grant execute on function public.create_song_with_first_version(text,text,text,text,text,text,text,text) to authenticated;
