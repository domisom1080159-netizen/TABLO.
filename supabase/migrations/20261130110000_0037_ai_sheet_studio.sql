-- TABLO. AI Score Studio: private reference storage and owner-only workspaces.
create table if not exists public.ai_sheet_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 150),
  source_file_name text not null,
  source_storage_path text not null unique,
  source_mime_type text not null check (source_mime_type in ('application/pdf','image/png','image/jpeg')),
  output_formats text[] not null default array['chords','tab','staff','combined']::text[],
  status text not null default 'review_required' check (status in ('review_required','ready','failed')),
  analysis jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ai_sheet_projects_user_created_idx on public.ai_sheet_projects(user_id, created_at desc);
alter table public.ai_sheet_projects enable row level security;
grant select, insert, update, delete on public.ai_sheet_projects to authenticated;
drop policy if exists "members manage own AI sheet projects" on public.ai_sheet_projects;
create policy "members manage own AI sheet projects" on public.ai_sheet_projects
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ai-sheet-sources','ai-sheet-sources',false,15728640,array['application/pdf','image/png','image/jpeg'])
on conflict (id) do update set public=false, file_size_limit=15728640, allowed_mime_types=array['application/pdf','image/png','image/jpeg'];

drop policy if exists "members upload own AI sheet sources" on storage.objects;
create policy "members upload own AI sheet sources" on storage.objects
  for insert to authenticated with check (bucket_id='ai-sheet-sources' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "members read own AI sheet sources" on storage.objects;
create policy "members read own AI sheet sources" on storage.objects
  for select to authenticated using (bucket_id='ai-sheet-sources' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "members delete own AI sheet sources" on storage.objects;
create policy "members delete own AI sheet sources" on storage.objects
  for delete to authenticated using (bucket_id='ai-sheet-sources' and (storage.foldername(name))[1]=(select auth.uid())::text);
