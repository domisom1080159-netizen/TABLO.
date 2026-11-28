# TABLO. v1.12.0-test.1 — Launch readiness build

日期：2026-11-28
狀態：TEST / 尚非正式版

## 已完成
- 將目前開發版本標記為 `v1.12.0-test.1`，網站全站顯示 TEST BUILD。
- 保留 v1.0.0 至 v1.11.0 歷史版本，不重寫正式歷史。
- 首頁新增曲風、難度篩選、最新／最早／歌名排序與分頁。
- 新增使用條款、隱私政策及著作權／下架申請說明草案。
- 新增會員資料匯出／帳號刪除申請，會員可於會員中心提出，管理員可在後台追蹤處理狀態。
- 投稿流程新增忙碌狀態、防止重複提交、檔案類型與大小驗證、失敗時清理已上傳檔案。
- 新增公開 sitemap 與 robots 規則。
- 新增 migration 0019_account_requests.sql，資料權利申請啟用 RLS 並限制本人／管理員權限。
- 新增會員 JSON 資料匯出 API，只能下載登入者自己的會員資料、作品資料、文字譜版本、收藏及檢舉紀錄。
- 新增全站載入中、錯誤及 404 頁面。
- 新增 sitemap.xml 與 robots.txt，避免會員、管理員、登入與投稿頁被搜尋引擎索引。
- 更新公告新增 v1.12.0-test.1，並修正測試版版號排序。
- 新增正式上架前 P0/P1/P2 功能與驗收清單。

## 尚未宣稱完成
- 真實會員登入、Google OAuth、投稿、版本還原、檢舉與管理流程仍需端到端測試。
- 使用條款、隱私政策仍是草案；正式上架前需補上聯絡窗口、資料保留與申訴流程並審閱。
- 上傳進度／重試、管理員稽核紀錄、帳號資料匯出／刪除、下載統計與留言等仍在待辦清單。
- Supabase Leaked Password Protection 與 Google OAuth Provider 仍需站長完成設定。

## 驗證
- 已將 Supabase 公告資料庫新增 v1.12.0-test.1 公告。
- CI 新增 production build 後的公開路由 smoke test。
- 待本次 CI 與 Vercel preview 完成後更新建置結果。


## OAuth 設定說明
- 新增站長專用 Google OAuth 設定文件 `docs/GOOGLE-OAUTH-SETUP.md`，列出 Google Cloud、Supabase Provider 與 Redirect URL 的設定步驟。
- 使用說明頁新增 Google 登入常見問題。

- 投稿頁新增 PDF／圖片即時預覽，並修正非同步提交前擷取表單資料的流程。

- 新增 `0022_account_deletion_foreign_keys.sql`，確保刪除會員時移除其作品、保留其他作品版本歷史並匿名化作者／檢舉者資訊。
- 新增 `docs/ACCOUNT-DELETION-PROCESS.md`，說明人工刪除前的檔案清理、管理員保護與驗證步驟。

- 修正檢舉、作品編輯與管理員發布公告的非同步表單資料擷取，避免登入檢查等待後表單內容遺失。

- 新增 `0023_prevent_duplicate_open_reports.sql`，同一會員對同一作品不能重複建立待處理中的檢舉。

- 會員刪除自己的作品時，會先清理該作品所有版本的 Storage 原始檔，再刪除作品資料。

- 管理員可檢視所有會員角色，以正確顯示管理員名單；角色寫入權限仍只保留給站長透過 Supabase SQL 操作。

- 管理後台新增一般聯絡與著作權申訴 Email 設定，並自動顯示於使用條款、隱私政策、著作權申訴及說明頁。
- 新增正式上線站長檢查清單，涵蓋 OAuth、SMTP、密碼安全、網域、法律審閱與端到端驗收。

- 加強會員、投稿、檢舉、作品編輯與管理員路由的 middleware 身分驗證；登入後會返回原本想前往的頁面。

- 最新測試版已部署至 Vercel Preview 並達到 READY；部署 commit 為 `cdcd7fd`。CI run #518 的 npm audit、TypeScript、Production Build 與 smoke tests 全數通過。

- Supabase 效能顧問發現 `user_roles` 有重複的管理員 SELECT RLS policy；已確認既有本人讀取政策本身包含管理員權限，因此移除重複政策，保留原有讀取權限並降低重複判斷。
- 新增 migration `0025_remove_redundant_user_roles_policy.sql`，已套用至 Supabase。
- 最新 Vercel Preview 已 READY，commit `cdcd7fd`；GitHub Actions run #518 全數通過。
