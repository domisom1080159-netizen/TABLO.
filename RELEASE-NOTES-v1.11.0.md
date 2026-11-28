# TABLO. v1.11.0 — 會員中心與登入流程更新

日期：2026-11-28

## 新功能
- 會員中心新增個人資料編輯、作品統計、收藏清單、檢舉紀錄。
- 樂譜詳情頁新增收藏／取消收藏，資料會同步儲存在會員帳號。
- 會員可更新密碼、登出，並設定顯示名稱與頭像網址。

## 登入改善
- Email 登入成功後導向會員中心。
- 註冊後清楚提示 Email 驗證狀態。
- 新增忘記密碼與重設密碼頁面。
- 對常見登入錯誤提供繁體中文說明。
- OAuth callback 會檢查 code exchange 結果並安全導向會員中心。
- 新增 Next.js 15 middleware，使用 Supabase SSR cookie session refresh，避免工作階段過期後會員被錯誤登出。

## 資料庫
- 新增 `song_favorites`，以 RLS 限制會員只能讀取、建立及刪除自己的收藏。
- Migration：`0018_member_favorites.sql`

## 尚待站長完成
- Google OAuth 必須在 Supabase Authentication → Providers → Google 填入 Google Cloud OAuth Client ID / Client Secret，並在 Google Cloud 將 Supabase 顯示的 callback URL 加入授權。
- Supabase Authentication → URL Configuration 必須允許網站網域的 `/auth/callback`。
- 啟用 Leaked Password Protection 後再進行正式上線檢查。

## 驗證狀態
- Migration 0018 已套用至 Supabase，收藏資料表存在。
- 管理員角色仍正確。
- 尚未以真實會員瀏覽器工作階段完成 Email、Google、收藏及密碼重設端到端測試。
