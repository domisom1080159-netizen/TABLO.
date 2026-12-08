# TABLO. Launch Readiness — v1.12.0-test.19

本文件是正式上架前的功能清單與驗收標準。歷史 v1.0.0–v1.11.0 保留不變；所有尚未正式發布的開發內容使用 `v1.12.0-test.N`。

## 已有基礎
- Email/password 與 Google OAuth 流程（Google OAuth 憑證仍需站長設定與端到端驗證）
- 會員資料、角色、投稿、編輯、刪除、版本紀錄與舊版還原
- PDF、PNG、JPG、純文字譜投稿；15MB 限制
- 收藏與會員中心
- 檢舉、管理員作品／會員／公告／網站設定管理
- RLS、Storage 路徑隔離、檔案不可覆寫、投稿暫停與會員停權
- 五款主題與響應式版面
- 更新公告及歷史版本

## v1.12.0-test.1 已開始
- 測試版標示與 package version
- 歌名／歌手搜尋、曲風／難度篩選、排序、分頁
- 使用條款、隱私政策、著作權與下架資訊頁（目前是草案，不能直接當成完整法律文件）
- 更新公告同步記錄

## 上架必要 — P0
- [ ] Email 註冊、驗證、登入、登出、忘記密碼、重設密碼全流程實測
- [ ] Google OAuth 設定完成並實測成功與錯誤回復
- [ ] 上傳、檢視、下載、編輯、刪除、版本更新、版本還原全流程實測（刪除流程已加入版本檔案清理）
- [ ] 會員只能編輯自己的作品；非管理員不能進入管理後台或提升權限
- [ ] 收藏只能由本人管理；停權會員不能投稿
- [x] 資料庫防止同一會員重複提交同一作品的待處理檢舉
- [ ] 檢舉建立、管理員處理、隱藏作品流程實測
- [ ] 手機、平板、桌面主要流程驗收
- [x] 全站錯誤、載入、404、空資料狀態；投稿表單欄位驗證、忙碌狀態與防重複提交（其他表單仍需逐一驗收）
- [ ] Supabase Auth 啟用 leaked-password protection；確認 Email SMTP／寄送限制
- [ ] 設定正式網域、OAuth allowlist、HTTPS、備份與復原流程
- [x] 管理後台可設定一般聯絡與著作權申訴 Email，並顯示於法律頁
- [ ] 站長填入正式聯絡信箱，完成隱私政策、使用條款、著作權通知程序法律審閱
- [x] GitHub Actions run #516 的 npm audit、TypeScript、production build、公開路由與受保護路由 smoke tests 全部通過（會員／管理員路由 307、未登入資料匯出 401）
- [ ] Supabase Security Advisor 的 leaked-password warning 尚未解除
- [x] 帳號刪除人工作業程序與資料庫 FK 清理規則文件化
- [ ] 錯誤監控、事故處理與復原演練
- [x] 管理員對作品、檢舉、公告、網站設定、會員資料與資料權利申請的稽核紀錄
- [x] 會員中心頭像上傳（PNG/JPG/WEBP，2MB 限制，獨立 Storage 權限）

## 上架建議 — P1
- [x] 公開會員個人頁、作品頁投稿者連結、更新日期、調弦與 Capo 資訊
- [ ] 下載／瀏覽統計採安全的伺服器端計數，避免任意客戶端偽造
- [x] 基礎 SEO metadata、Open Graph、sitemap、robots（分享卡片圖片仍待補）
- [x] 搜尋結果篩選器保留、清除與無結果建議
- [x] 使用說明 FAQ，涵蓋搜尋、投稿、收藏、版本、檢舉與資料權利
- [x] 投稿前 PDF／圖片預覽
- [ ] 上傳百分比進度、取消與失敗重試操作
- [x] 管理員操作稽核紀錄
- [ ] 批次管理與檢舉處理備註
- [x] 會員可下載 JSON 個人資料副本，並提出帳號刪除申請；人工刪除流程與 FK 清理規則已文件化（仍由站長手動執行）

## 後續社群功能 — P2
- [ ] 留言與回覆（需防垃圾訊息、檢舉及管理機制）
- [ ] 作者追蹤與新作品通知
- [ ] 個人歌單／收藏分類
- [ ] 作品評分與修訂建議
- [ ] 進階 TAB 編輯器、和弦圖與節拍資訊

## 驗收原則
每項功能必須同時具備 UI、資料庫權限、錯誤處理及可重現測試。未經實際測試的功能不得標示為「已完成」。正式上架前需先通過 P0；P1 可按風險分階段，但法律、帳號安全、資料保護與核心投稿不可延後。

## v1.12.0-test.2 驗證紀錄
- [x] 對 Vercel Preview 實際 HTTP smoke test：首頁、更新公告、登入、條款、隱私頁皆 200。
- [x] 未登入的會員中心、管理後台、投稿、檢舉路由皆 307 導向登入，並保留 next 目的地。
- [x] Google Provider 實際 API 探測確認仍未啟用（400 provider is not enabled）；需站長設定。
- [x] 忘記密碼與重設密碼流程補上例外處理；CI 新增重設頁 smoke test。
- [ ] 站長帳號真實密碼登入、寄信驗證、密碼重設與工作階段持續性瀏覽器驗收。
- [x] v1.12.0-test.2 GitHub Actions run #560：npm audit、TypeScript、production build、公開／受保護路由 smoke tests 全數通過。
- [x] v1.12.0-test.2 Vercel Preview 已 READY（commit `410bf01`），穩定測試網址：https://tablo-git-fix-nextjs-app-router-structure-iyoyo1126-1748.vercel.app
- [ ] 仍需站長實際登入、重設密碼郵件及 Google OAuth 端到端驗收。

## v1.12.0-test.3 OAuth callback repair
- [x] Middleware detects Supabase PKCE `code` returned to the configured Site URL root and internally routes it through `/auth/callback` for server-side code exchange.
- [ ] Owner must allow-list the stable Vercel preview callback URL in Supabase Auth → URL Configuration; if not allow-listed, Supabase may continue to fall back to its Site URL.
- [ ] Complete one real Google account selection and verify redirect to `/my`, session persistence after refresh, and sign-out.

## v1.12.0-test.19 password screening and verification
- [x] Email signup and password-reset forms run a privacy-preserving Pwned Passwords range lookup before submitting the password to Supabase Auth.
- [x] GitHub Actions run #664 passed dependency audit, TypeScript, Next.js production build, and production smoke tests.
- [x] Vercel Preview build for commit `3a6e5de` completed with state READY.
- [ ] This is a client-side flow guard only; direct calls to Supabase Auth can bypass it. Complete server-side leaked-password enforcement remains unresolved on the current configuration.
- [ ] Real owner sign-in, password reset email delivery, Google OAuth and member upload/download flows still require browser-level acceptance.
- [ ] The preview URL is a test deployment, not the production release.
