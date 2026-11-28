-- Run this AFTER assigning the first admin in user_roles.
do $$
declare v_admin uuid;
begin
 select user_id into v_admin from public.user_roles where role='admin' order by created_at limit 1;
 if v_admin is null then raise exception 'Assign the first admin before seeding announcements'; end if;
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.0.0-test.1','TABLO. 初始版本與公告系統建立','新功能',
 E'【初始網站】建立 TABLO. 吉他譜分享平台的第一個可持續開發版本。\\n\\n【更新公告】建立版本更新公告系統，支援公告分類、公告詳細內容、首頁最新公告，以及管理員公告管理介面。\\n\\n【管理方式】公告內容可由管理員維護，作為後續功能更新與修正的正式紀錄。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.0.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.1.0-test.1','作品管理與版本更新流程','新功能',
 E'【我的作品】新增會員自己的作品管理入口。\\n\\n【作品編輯】新增作品編輯頁面，讓投稿者管理已發布的吉他譜資料。\\n\\n【版本更新】新增版本更新 RPC，為後續保留作品版本紀錄與更新流程建立基礎。\\n\\n【檢舉功能】新增檢舉表單，讓使用者能回報有問題的作品。\\n\\n【部署文件】補充更完整的部署說明，整理網站上線所需設定。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.1.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.2.0-test.1','TABLO. 穩定性與上線準備更新','改善',
 E'【上傳流程】作品與第一個版本改為單一資料庫交易，避免中途失敗留下不完整作品。\n\n【檔案檢查】上傳時檢查副檔名、MIME 類型與 15MB 大小限制。\n\n【開發品質】加入 TypeScript 型別檢查與 GitHub Actions 自動建置流程。\n\n【修正】修正 Google OAuth callback 的 Cookie 型別問題。\n\n【注意】此版本仍需完成 Supabase Migration、Google OAuth 網域設定與正式環境測試後才能對外開放。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.2.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.3.0-test.1','版本紀錄與安全更新','新功能',
 E'【版本紀錄】作品頁新增完整版本列表，可查看每次更新的時間、說明與檔案。\n\n【版本還原】作者或管理員可以將舊版本恢復為目前公開版本，其他版本仍會保留。\n\n【檔案安全】版本發布 RPC 會確認檔案路徑屬於目前登入者，避免引用其他會員的儲存空間路徑。\n\n【資料庫】新增 restore_song_version 與加強版 publish_song_version。\n\n注意：需依序套用資料庫 Migration 0001 至 0006，才會啟用這些功能。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.3.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.4.0-test.1','站長網站設定與投稿控制','新功能',
 E'【網站設定】管理員後台新增網站設定頁。\n\n【投稿控制】站長可以暫停或重新開放會員上傳新吉他譜，不影響既有作品瀏覽與下載。\n\n【管理後台】新增作品管理、檢舉管理、會員列表與公告管理入口。\n\n注意：需套用 Migration 0001 至 0008，並執行管理員公告 seed，才能完整啟用。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.4.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.5.0-test.1','會員停權與投稿權限管理','新功能',
 E'【會員管理】管理員可暫停或恢復會員投稿權限。\n\n【權限保護】被停權的會員無法新增作品、更新版本或送出檢舉。\n\n【管理員保護】管理員角色不會透過會員管理介面授予或移除，避免權限遭到自我提升。\n\n注意：需套用 Migration 0001 至 0010。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.5.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.6.0-test.1','投稿暫停設定的資料庫權限強化','錯誤修正',
 E'【權限修正】投稿暫停設定現在不只在畫面上阻擋，也會由資料庫 RLS 與 Storage policy 強制執行。\n\n【安全性】會員無法繞過前端直接呼叫 API 上傳新作品或建立新版本。\n\n注意：需套用 Migration 0001 至 0012。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.6.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.7.0-test.1','樂譜檔案版本不可覆寫','錯誤修正',
 E'【檔案安全】已發布的樂譜檔案改為不可原地覆寫。\n\n【版本完整性】更新檔案必須建立新的版本紀錄，舊版本檔案保持不變，避免歷史版本被悄悄修改。\n\n注意：需套用 Migration 0001 至 0014。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.7.0-test.1');
 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.8.0-test.1','資料庫安全與效能強化','改善',
 E'【安全性】限制一般訪客直接呼叫新會員初始化函式，降低不必要的資料庫 RPC 暴露。\n\n【效能】為公告作者、檢舉人、檢舉作品、網站設定更新者、版本建立者與作品目前版本等外鍵新增索引。\n\n【探索體驗】首頁新增歌名與歌手搜尋，支援快速篩選公開吉他譜。\n\n【部署檢查】完成 Vercel Preview 建置與資料庫安全檢查；Google OAuth 與首位管理員仍需完成設定。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.8.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.9.0-test.1','五款主題與三端響應式介面','新功能',
 E'【主題切換】新增奶油紙感、午夜黑膠、海岸藍調、暮色紫霧與抹茶森林五款網站主題，選擇會保存在目前瀏覽器。

【手機介面】新增可收合導覽選單、適合觸控的按鈕尺寸與窄螢幕版面。

【平板介面】針對 768–1100px 螢幕調整導覽間距、內容寬度與卡片留白。

【桌面介面】擴大內容最大寬度，統一卡片、表單與閱讀區域的視覺層級。

【無障礙】補上鍵盤焦點樣式、導覽選單狀態與減少動態效果偏好支援。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.9.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.10.0-test.1','公開資料讀取與資料庫權限修正','錯誤修正',
 E'【訪客瀏覽修正】補齊 Supabase Data API 的最小必要資料表權限，讓未登入訪客能讀取公開吉他譜與公告。\n\n【管理員安全】將管理員判斷函式移至非公開 private schema，避免透過公開 RPC 端點直接呼叫。\n\n【會員權限】補齊投稿、作品更新、版本管理、檢舉及管理公告所需的 authenticated 權限，並保留 RLS 權限檢查。\n\n【管理保護】一般會員仍無法新增或修改管理員角色。\n\n【效能】合併會員個人資料更新政策，並將 auth helper 呼叫改為 statement-level evaluation。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.10.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.10.1-test.1','檢舉權限效能微調','改善',
 E'【資料庫效能】調整檢舉新增政策中的登入身分查詢，避免資料列逐筆重複計算，維持原有會員身分與停權檢查。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.10.1-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.10.2-test.1','主題色彩即時預覽','改善',
 E'【主題提示】主題選擇器新增目前配色的小圓點預覽，切換時同步更新，讓不同主題更容易辨識。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.10.2-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.11.0-test.1','會員中心與登入流程全面更新','新功能',
 E'【會員中心】新增個人資料編輯、作品統計、收藏清單、檢舉紀錄、密碼更新與登出。\\n\\n【收藏系統】樂譜頁支援收藏與取消收藏，資料儲存在會員帳號並由 RLS 保護。\\n\\n【登入改善】Email 登入成功導向會員中心，新增註冊驗證提示、忘記密碼、重設密碼及繁體中文錯誤說明。\\n\\n【工作階段】新增 Supabase SSR session refresh middleware。\\n\\n【注意】Google OAuth 憑證及網站 callback URL 仍須由站長完成設定。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.11.0-test.1');

 insert into public.announcements(version,title,category,content,author_id,is_published)
 select 'v1.12.0-test.1','正式上架前整體功能補強與驗收','重要通知',
 E'【測試版本】目前開發版本統一標記為 v1.12.0-test.1，歷史 v1.x 公告保留不變。\\n\\n【探索體驗】新增曲風與難度篩選、排序及分頁。\\n\\n【投稿改善】新增防重複提交、欄位驗證、上傳錯誤處理及失敗檔案清理。\\n\\n【會員資料權利】會員可下載自己的 JSON 資料副本，也可提出帳號刪除申請，管理員可於後台追蹤處理狀態。\\n\\n【會員頭像】會員中心支援 PNG、JPG、WEBP 頭像上傳，限制 2MB 並使用獨立 Storage bucket 權限保護。\\n\\n【使用體驗】新增全站載入、錯誤與 404 狀態。\\n\\n【上架準備】新增使用條款、隱私政策、著作權／下架說明、sitemap 與 robots 規則。法律頁仍為草案，正式上線前需補上聯絡窗口並完成審閱。\\n\\n【後續驗收】仍需完成登入、Google OAuth、投稿、版本管理、檢舉及管理流程端到端測試。此測試版尚非正式上線版本。',
 v_admin,true
 where not exists(select 1 from public.announcements where version='v1.12.0-test.1');
end $$;

 
update public.announcements
set content=content||E'\\n\\n【使用說明】新增常見問題中心，整理搜尋、投稿、收藏、版本、檢舉與資料權利操作。\\n\\n【登入錯誤改善】Google OAuth callback 保留供應商錯誤資訊並提供繁體中文提示；新註冊與重設密碼最低長度提高為 8 字元。'
where version='v1.12.0-test.1' and position('【使用說明】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【公開會員頁】新增會員公開個人頁，展示公開名稱、頭像與已發布作品；樂譜頁新增投稿者連結、更新日期、調弦與 Capo 資訊，sitemap 會列出公開會員頁。'
where version='v1.12.0-test.1' and position('【公開會員頁】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【管理員稽核】新增管理員操作紀錄，追蹤作品、檢舉、公告、網站設定、會員資料與資料權利申請的變更，只有管理員可查閱。'
where version='v1.12.0-test.1' and position('【管理員稽核】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【Google OAuth 設定說明】新增站長專用設定文件，整理 Google Cloud OAuth Client、Supabase Google Provider 與 Redirect URL 的設定步驟；使用說明頁也新增相關常見問題。'
where version='v1.12.0-test.1' and position('【Google OAuth 設定說明】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【投稿預覽】投稿頁新增 PDF 與圖片檔案預覽，讓投稿者發布前確認檔案內容。'
where version='v1.12.0-test.1' and position('【投稿預覽】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【帳號刪除流程】新增 0022 資料庫參照清理規則，並建立站長人工刪除操作文件，說明 Storage 檔案清理、Auth 使用者刪除及作者資訊匿名化。'
where version='v1.12.0-test.1' and position('【帳號刪除流程】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【表單穩定性】修正檢舉、作品編輯與管理員發布公告的非同步表單資料擷取，避免登入檢查等待後表單內容遺失。'
where version='v1.12.0-test.1' and position('【表單穩定性】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【檢舉防重複】新增資料庫唯一索引，避免同一會員對同一作品重複建立待處理中的檢舉。'
where version='v1.12.0-test.1' and position('【檢舉防重複】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【作品刪除清理】會員刪除自己的作品時，會先清理該作品各版本的 Storage 原始檔，再刪除作品資料。'
where version='v1.12.0-test.1' and position('【作品刪除清理】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【管理員角色檢視】管理員可檢視會員角色名單，角色升級／降級仍只能由站長透過資料庫操作。'
where version='v1.12.0-test.1' and position('【管理員角色檢視】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【正式上線準備】管理後台新增一般聯絡與著作權申訴 Email 設定，會顯示於條款、隱私、著作權與說明頁。新增站長正式上線檢查清單，整理 OAuth、SMTP、密碼安全、網域、法律審閱及端到端驗收。'
where version='v1.12.0-test.1' and position('【正式上線準備】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【登入導向與路由保護】middleware 強制保護會員中心、投稿、檢舉、作品編輯與管理員頁面；登入後返回原本想前往的頁面。'
where version='v1.12.0-test.1' and position('【登入導向與路由保護】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【測試版部署】v1.12.0-test.1 已部署至 Vercel Preview 並達到 READY；GitHub Actions run #518 的安全稽核、型別檢查、正式建置及路由 smoke tests 全數通過。此網址僅供測試，尚非正式上線。'
where version='v1.12.0-test.1' and position('【測試版部署】' in content)=0;

update public.announcements
set content=content||E'\\n\\n【資料庫效能修正】移除 user_roles 重複的管理員讀取 RLS policy；保留原本會員本人及管理員讀取權限，減少重複政策判斷。'
where version='v1.12.0-test.1' and position('【資料庫效能修正】' in content)=0;

-- v1.12.0-test.2: preserve the full previous announcement and append the auth hardening patch.
insert into public.announcements (title, content, category, version, published_at)
select
  '登入與密碼重設流程穩定性修正',
  content || E'\\n\\n【v1.12.0-test.2 修正】忘記密碼寄送失敗時會顯示可理解的錯誤並解除載入狀態；重設密碼頁會處理過期或已使用的重設連結，避免未處理例外。CI 新增重設密碼頁路由 smoke test。此版本仍為測試版。',
  '錯誤修正',
  'v1.12.0-test.2',
  now()
from public.announcements
where version = 'v1.12.0-test.1'
  and not exists (select 1 from public.announcements where version = 'v1.12.0-test.2');

update public.announcements
set content=content || E'\\n【Middleware 效能改善】公開頁面不再額外呼叫 Supabase 驗證 claims；只有會員與管理員受保護路由才執行登入檢查，降低公開頁面的外部請求延遲。',
    updated_at=now()
where version='v1.12.0-test.2'
  and position('【Middleware 效能改善】' in content)=0;

update public.announcements
set content=content || E'\\n【匿名路由快速攔截】未登入且沒有 Supabase 工作階段 Cookie 時，受保護頁面會直接導向登入，不必先發出 Auth 網路請求；若有 Cookie 仍會驗證 claims 才放行。',
    title='登入與密碼重設流程穩定性修正'
where version='v1.12.0-test.2'
  and position('【匿名路由快速攔截】' in content)=0;

update public.announcements
set content=content || E'\\n【測試版重新部署】v1.12.0-test.2 已部署至 Vercel Preview（READY）；GitHub Actions run #560 的安全稽核、型別檢查、正式建置與公開／受保護路由 smoke tests 全數通過。測試網址：https://tablo-git-fix-nextjs-app-router-structure-iyoyo1126-1748.vercel.app',
    title='登入與密碼重設流程穩定性修正'
where version='v1.12.0-test.2'
  and position('【測試版重新部署】' in content)=0;

insert into public.announcements(version,title,category,content,author_id,is_published)
select 'v1.12.0-test.4','測試樂譜閱讀器、收藏體驗與回饋收件匣','新功能',
E'【測試樂譜】新增 TABLO. 原創練習譜頁面，供測試閱讀器操作。\n\n【閱讀器】新增放大、縮小、重設縮放與另存樂譜；正式作品頁共用同一閱讀器，收藏功能保留。\n\n【回饋與建議】新增公開回饋表單，支援功能建議、錯誤回報、樂譜問題與合作洽詢；管理員可於後台收件匣查看並透過 Email 回覆。\n\n【版本標記】歷史公告版本統一加上 TEST 標記，明確表示目前均屬測試版本。\n\n【注意】回饋資料會安全儲存於資料庫；自動寄送通知信需另行設定郵件服務。此版本尚非正式上線。',
v_admin,true
where not exists(select 1 from public.announcements where version='v1.12.0-test.4');
