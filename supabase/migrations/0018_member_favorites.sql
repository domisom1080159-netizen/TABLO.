-- TABLO. v1.11.0: member favorites
create table if not exists public.song_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, song_id)
);
create index if not exists song_favorites_song_idx on public.song_favorites(song_id);
alter table public.song_favorites enable row level security;
create policy favorites_read_own on public.song_favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy favorites_insert_own on public.song_favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy favorites_delete_own on public.song_favorites for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.song_favorites to authenticated;
