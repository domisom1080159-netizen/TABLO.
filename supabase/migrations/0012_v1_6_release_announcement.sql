-- TABLO. v1.6.0 release announcement seed.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is not null and not exists(select 1 from public.announcements where version='v1.6.0') then
  insert into public.announcements(version,title,category,content,author_id,is_published)
  values('v1.6.0','投稿暫停設定的資料庫權限強化','錯誤修正',
  E'【權限修正】投稿暫停設定現在不只在畫面上阻擋，也會由資料庫 RLS 與 Storage policy 強制執行。\n\n【安全性】會員無法繞過前端直接呼叫 API 上傳新作品或建立新版本。\n\n注意：需套用 Migration 0001 至 0011。',
  v_admin,true);
 end if;
end $$;
