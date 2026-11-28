-- TABLO. v1.12.0-test.4
-- Mark every existing release note as a test build and add a private feedback inbox.
update public.announcements
set version = case
  when version ~ '-test[.][0-9]+$' then version
  else version || '-test.1'
end,
updated_at = now()
where version !~ '-test[.][0-9]+$';

create table if not exists public.feedback_messages (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('功能建議','錯誤回報','樂譜問題','合作洽詢','其他')),
  name text check (name is null or char_length(name) <= 80),
  email text check (email is null or char_length(email) <= 254),
  message text not null check (char_length(message) between 5 and 4000),
  created_at timestamptz not null default now()
);
alter table public.feedback_messages enable row level security;
drop policy if exists feedback_public_submit on public.feedback_messages;
create policy feedback_public_submit on public.feedback_messages
  for insert to anon, authenticated
  with check (
    char_length(message) between 5 and 4000
    and (name is null or char_length(name) <= 80)
    and (email is null or char_length(email) <= 254)
  );
drop policy if exists feedback_admin_read on public.feedback_messages;
create policy feedback_admin_read on public.feedback_messages
  for select to authenticated
  using ((select private.is_admin()));
revoke all on public.feedback_messages from public;
grant insert on public.feedback_messages to anon, authenticated;
grant select on public.feedback_messages to authenticated;

-- Publish the current test release note using the already configured site owner.
insert into public.announcements(version,title,category,content,author_id,is_published)
select 'v1.12.0-test.4',
       '測試樂譜閱讀器、收藏體驗與回饋收件匣',
       '新功能',
       E'【測試樂譜】新增 TABLO. 原創練習譜頁面，供測試閱讀器操作。\n\n【閱讀器】新增放大、縮小、重設縮放與另存樂譜；正式作品頁共用同一閱讀器，收藏功能保留。\n\n【回饋與建議】新增公開回饋表單，支援功能建議、錯誤回報、樂譜問題與合作洽詢；管理員可於後台收件匣查看並透過 Email 回覆。\n\n【版本標記】歷史公告版本統一加上 TEST 標記，明確表示目前均屬測試版本。\n\n【注意】回饋資料會安全儲存於資料庫；自動寄送通知信需另行設定郵件服務。此版本尚非正式上線。',
       user_id,true
from public.user_roles
where role='admin'
  and not exists(select 1 from public.announcements where version='v1.12.0-test.4')
order by created_at
limit 1;
