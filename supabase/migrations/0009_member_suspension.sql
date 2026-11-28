-- TABLO. v1.5: admin-controlled member suspension.
alter table public.profiles add column if not exists is_suspended boolean not null default false;

drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update to authenticated
using(public.is_admin()) with check(public.is_admin());

create or replace function public.prevent_member_suspension_self_change()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.is_suspended is distinct from old.is_suspended and not public.is_admin() then
    raise exception 'Only the site administrator can change member suspension';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_prevent_self_suspension on public.profiles;
create trigger profiles_prevent_self_suspension
before update of is_suspended on public.profiles
for each row execute function public.prevent_member_suspension_self_change();

drop policy if exists songs_member_insert on public.songs;
create policy songs_member_insert on public.songs for insert to authenticated
with check(uploader_id=auth.uid() and exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false
));

drop policy if exists songs_owner_update on public.songs;
create policy songs_owner_update on public.songs for update to authenticated
using(uploader_id=auth.uid() or public.is_admin())
with check(public.is_admin() or (uploader_id=auth.uid() and exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false
)));

drop policy if exists versions_owner_insert on public.song_versions;
create policy versions_owner_insert on public.song_versions for insert to authenticated
with check(created_by=auth.uid() and exists(
  select 1 from public.songs s
  join public.profiles p on p.id=auth.uid()
  where s.id=song_id and p.is_suspended=false
  and (s.uploader_id=auth.uid() or public.is_admin())
));

drop policy if exists reports_member_insert on public.reports;
create policy reports_member_insert on public.reports for insert to authenticated
with check(reporter_id=auth.uid() and exists(
  select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false
));

drop policy if exists sheets_owner_insert on storage.objects;
create policy sheets_owner_insert on storage.objects for insert to authenticated
with check(bucket_id='guitar-sheets'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_suspended=false)
);
