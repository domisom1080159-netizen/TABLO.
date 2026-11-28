# TABLO. v1.2.0 — 穩定性與上線準備更新

**分類：改善 / 錯誤修正**

## 本次更新
- 作品與第一個版本改為單一資料庫交易，避免中途失敗留下不完整作品。
- 上傳時檢查副檔名、MIME 類型與 15MB 大小限制。
- 加入 TypeScript 型別檢查與 GitHub Actions 自動建置流程。
- 修正 Google OAuth callback 的 Cookie 型別問題。

## 尚未完成（不得視為正式上線）
- 套用 Supabase migrations 並確認 Storage bucket / RLS。
- 設定唯一管理員帳號與管理員後台。
- 設定 Google OAuth redirect URL、Email 驗證與正式網域。
- 實測註冊、登入、上傳、下載、編輯、版本歷史、回報與管理員權限。
- 完成正式部署及部署後冒煙測試。
