-- Prevent non-admin members from changing moderation status or song ownership.
-- Owners retain normal metadata editing and the existing version RPC workflows.

create or replace function private.prevent_non_admin_song_status_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
     and not private.is_admin() then
    raise exception 'Only administrators may change a song moderation status'
      using errcode = '42501';
  end if;

  if not private.is_admin()
     and (new.id is distinct from old.id
          or new.uploader_id is distinct from old.uploader_id) then
    raise exception 'Song identity and ownership cannot be changed by members'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists songs_protect_moderation_fields on public.songs;
create trigger songs_protect_moderation_fields
before update of status, id, uploader_id on public.songs
for each row execute function private.prevent_non_admin_song_status_change();
