-- TABLO. v1.2.0 release announcement seed.
-- If an administrator already exists, publish the release note to the in-site changelog.
-- If the first administrator is configured later, this note remains available in RELEASE-NOTES-v1.2.0.md.

do $$
declare
  v_admin uuid;
begin
  select user_id into v_admin
  from public.user_roles
  where role = 'admin'
  order by created_at
  limit 1;

  if v_admin is not null and not exists (
    select 1 from public.announcements where version = 'v1.2.0'
  ) then
    insert into public.announcements
      (version, title, category, content, author_id, is_published)
    values
      ('v1.2.0',
       'TABLO. 穩定性與上線準備更新',
       '改善',
       E'本次更新重點：\n\n【上傳流程】作品與第一個版本改為單一資料庫交易，避免中途失敗留下不完整作品。\n\n【檔案檢查】上傳時檢查副檔名、MIME 類型與 15MB 大小限制。\n\n【開發品質】加入 TypeScript 型別檢查與 GitHub Actions 自動建置流程。\n\n【修正】修正 Google OAuth callback 的 Cookie 型別問題。\n\n【注意】此版本仍需完成 Supabase Migration、Google OAuth 網域設定與正式環境測試後才能對外開放。',
       v_admin,
       true);
  end if;
end $$;
