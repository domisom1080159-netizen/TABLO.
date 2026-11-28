-- Run in Supabase SQL Editor after applying migrations 0001-0024.
do $$
declare
  required_table text;
  required_tables text[] := array['profiles','user_roles','songs','song_versions','reports','announcements','site_settings','song_favorites','account_requests','admin_audit_logs'];
begin
  foreach required_table in array required_tables loop
    if to_regclass('public.' || required_table) is null then
      raise exception 'Missing table public.%', required_table;
    end if;
    if not exists (
      select 1 from pg_class
      where oid = to_regclass('public.' || required_table)
        and relrowsecurity = true
    ) then
      raise exception 'RLS is not enabled on public.%', required_table;
    end if;
  end loop;

  if to_regprocedure('public.create_song_with_first_version(text,text,text,text,text,text,text,text)') is null then
    raise exception 'Missing create_song_with_first_version RPC';
  end if;
  if to_regprocedure('public.publish_song_version(uuid,text,text,text,text)') is null then
    raise exception 'Missing publish_song_version RPC';
  end if;
  if to_regprocedure('public.restore_song_version(uuid,uuid)') is null then
    raise exception 'Missing restore_song_version RPC';
  end if;
  if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='is_suspended') then
    raise exception 'Missing profiles.is_suspended column';
  end if;
  if to_regprocedure('private.is_admin()') is null then
    raise exception 'Missing private.is_admin helper';
  end if;
  if has_function_privilege('anon','public.is_admin()','EXECUTE') then
    raise exception 'Public is_admin RPC must not be executable by anon';
  end if;
  if not has_table_privilege('anon','public.songs','SELECT') then
    raise exception 'Missing anon SELECT grant on public.songs';
  end if;
  if has_table_privilege('authenticated','public.user_roles','INSERT') then
    raise exception 'Members must not be able to insert user roles';
  end if;
  if not exists(select 1 from storage.buckets where id='guitar-sheets') then
    raise exception 'Missing guitar-sheets Storage bucket';
  end if;
  if not exists(select 1 from storage.buckets where id='member-avatars' and public=true and file_size_limit=2097152) then
    raise exception 'Missing or misconfigured member-avatars Storage bucket';
  end if;
  if has_function_privilege('anon','private.capture_admin_audit()','EXECUTE') or has_function_privilege('authenticated','private.capture_admin_audit()','EXECUTE') then
    raise exception 'Audit trigger function must not be directly executable by API roles';
  end if;
  if position('ON DELETE CASCADE' in pg_get_constraintdef((select oid from pg_constraint where conname='songs_uploader_id_fkey'))) = 0 then
    raise exception 'Deleting a member must cascade their owned songs';
  end if;
  if position('ON DELETE SET NULL' in pg_get_constraintdef((select oid from pg_constraint where conname='song_versions_created_by_fkey'))) = 0 then
    raise exception 'Deleting a member must preserve version rows with null creator attribution';
  end if;
  if position('ON DELETE SET NULL' in pg_get_constraintdef((select oid from pg_constraint where conname='announcements_author_id_fkey'))) = 0 then
    raise exception 'Deleting a member must preserve announcements with null author attribution';
  end if;
  if not exists(select 1 from pg_indexes where schemaname='public' and indexname='reports_one_open_per_member_per_song') then
    raise exception 'Missing duplicate active report protection index';
  end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='user_roles' and policyname='roles_admin_read' and cmd='SELECT') then
    raise exception 'Missing administrator role read policy';
  end if;
  if exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='sheets_owner_update') then
    raise exception 'Storage file overwrite policy must be removed';
  end if;
end $$;

select
  b.id as bucket_id,
  b.public as is_public,
  b.file_size_limit,
  b.allowed_mime_types
from storage.buckets b
where b.id = 'guitar-sheets';

select
  tablename,
  policyname,
  cmd
from pg_policies
where schemaname in ('public','storage')
  and (
    tablename in ('songs','song_versions','user_roles','reports','announcements','site_settings','song_favorites','account_requests','admin_audit_logs')
    or (schemaname='storage' and tablename='objects')
  )
order by schemaname, tablename, policyname;
