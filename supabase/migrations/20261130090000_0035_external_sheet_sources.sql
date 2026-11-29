alter table public.songs
  add column if not exists source_type text not null default 'uploaded',
  add column if not exists source_url text,
  add column if not exists source_name text,
  add column if not exists source_author text,
  add column if not exists preview_url text,
  add column if not exists preview_type text,
  add column if not exists preview_permission_confirmed boolean not null default false,
  add column if not exists rights_note text;

alter table public.songs
  drop constraint if exists songs_source_type_check,
  add constraint songs_source_type_check check (source_type in ('uploaded','external')),
  drop constraint if exists songs_preview_type_check,
  add constraint songs_preview_type_check check (preview_type is null or preview_type in ('pdf','image')),
  drop constraint if exists songs_external_source_url_check,
  add constraint songs_external_source_url_check check (source_url is null or (source_url ~* '^https://' and length(source_url) <= 2048)),
  drop constraint if exists songs_external_preview_url_check,
  add constraint songs_external_preview_url_check check (preview_url is null or (preview_url ~* '^https://' and length(preview_url) <= 2048));

create index if not exists songs_source_type_published_idx on public.songs(source_type, status, created_at desc);