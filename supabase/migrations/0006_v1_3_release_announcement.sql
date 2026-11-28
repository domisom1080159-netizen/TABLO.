-- TABLO. v1.3.0 release note: version history, restore and file ownership checks.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is not null and not exists(select 1 from public.announcements where version='v1.3.0') then
  insert into public.announcements(version,title,category,content,author_id,is_published)
  values('v1.3.0','版本紀錄與安全更新','新功能',
  E'【版本紀錄】作品頁新增完整版本列表，可查看每次更新的時間、說明與檔案。\n\n【版本還原】作者或管理員可以將舊版本恢復為目前公開版本，其他版本仍會保留。\n\n【檔案安全】版本發布 RPC 會確認檔案路徑屬於目前登入者，避免引用其他會員的儲存空間路徑。\n\n【資料庫】新增 restore_song_version 與加強版 publish_song_version。\n\n注意：需依序套用資料庫 Migration 0001 至 0005，才會啟用這些功能。',
  v_admin,true);
 end if;
end $$;
