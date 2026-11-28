-- TABLO. v1.7.0 release announcement seed.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is not null and not exists(select 1 from public.announcements where version='v1.7.0') then
  insert into public.announcements(version,title,category,content,author_id,is_published)
  values('v1.7.0','樂譜檔案版本不可覆寫','錯誤修正',
  E'【檔案安全】已發布的樂譜檔案改為不可原地覆寫。\n\n【版本完整性】更新檔案必須建立新的版本紀錄，舊版本檔案保持不變，避免歷史版本被悄悄修改。\n\n注意：需套用 Migration 0001 至 0013。',
  v_admin,true);
 end if;
end $$;
