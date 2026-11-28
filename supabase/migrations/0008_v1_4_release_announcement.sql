-- TABLO. v1.4.0 release announcement seed for site settings.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is not null and not exists(select 1 from public.announcements where version='v1.4.0') then
  insert into public.announcements(version,title,category,content,author_id,is_published)
  values('v1.4.0','站長網站設定與投稿控制','新功能',
  E'【網站設定】管理員後台新增網站設定頁。\n\n【投稿控制】站長可以暫停或重新開放會員上傳新吉他譜，不影響既有作品瀏覽與下載。\n\n【管理後台】新增作品管理、檢舉管理、會員列表與公告管理入口。\n\n注意：需套用 Migration 0001 至 0008，並執行管理員公告 seed，才能完整啟用。',
  v_admin,true);
 end if;
end $$;
