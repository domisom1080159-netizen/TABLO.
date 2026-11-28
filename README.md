# TABLO. — Guitar Sheet Archive

繁體中文吉他譜分享平台。使用 Next.js App Router + Supabase，視覺採米白、森林綠與音樂雜誌編排。

## 功能
- 公開首頁、最新吉他譜與版本更新公告
- Email/密碼註冊登入及 Google OAuth（需在 Supabase 啟用供應商）
- 會員上傳 PDF、PNG、JPG 或文字吉他譜
- 公開作品詳情及下載
- 會員「我的作品」、編輯作品資訊、刪除作品
- 更新樂譜時建立新版本，保留舊版本；原作品網址不變
- 版本更新公告公開頁及管理員發布表單
- 會員檢舉表單
- Supabase RLS、會員/管理員角色及 Storage 寫入路徑限制

## 技術
- Next.js 15 / React 19 / TypeScript
- Supabase Auth / PostgreSQL / Storage
- Tailwind CSS 4（另有少量自訂 CSS）

## 設定與部署
請依 `DEPLOY-CHECKLIST.md` 操作。資料庫 migration 必須依序執行：
1. `supabase/migrations/0001_tablo.sql`
2. `supabase/migrations/0002_version_updates.sql`

複製 `.env.example` 為 `.env.local`，填入 Supabase Project URL 與 Publishable/anon key。不要把 `service_role` 或 Secret Key 放進 `NEXT_PUBLIC_` 環境變數、前端程式碼或 Git。

## 本機啟動
```bash
cp .env.example .env.local
npm install
npm run dev
```

## 目前範圍與注意事項
這是可部署的程式專案，不代表已連接使用者的 Supabase、Google OAuth 或 Vercel，也不代表已經公開上線。管理員帳號需由專案擁有者在 Supabase SQL Editor 以一次性 SQL 指定自己的 Auth UUID。一般會員不能透過網站自行升級管理員。

目前已提供基本作品編輯/版本新增、刪除、檢舉和公告發布流程。收藏、留言、進階搜尋/分頁、完整會員管理與檢舉處理後台、上傳惡意檔案掃描及濫用速率限制尚未包含，正式公開前應再測試及補強。版本上傳會先傳 Storage 再呼叫資料庫 RPC；若 RPC 失敗，可能留下未引用的檔案，需要管理員定期清理。
