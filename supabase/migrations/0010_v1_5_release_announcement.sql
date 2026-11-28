-- TABLO. v1.5.0 release announcement seed.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is not null and not exists(select 1 from public.announcements where version='v1.5.0') then
  insert into public.announcements(version,title,category,content,author_id,is_published)
  values('v1.5.0','會員停權與投稿權限管理','新功能',
  E'【會員管理】管理員可暫停或恢復會員投稿權限。\n\n【權限保護】被停權的會員無法新增作品、更新版本或送出檢舉。\n\n【管理員保護】管理員角色不會透過會員管理介面授予或移除，避免權限遭到自我提升。\n\n注意：需套用 Migration 0001 至 0009。',
  v_admin,true);
 end if;
end $$;
