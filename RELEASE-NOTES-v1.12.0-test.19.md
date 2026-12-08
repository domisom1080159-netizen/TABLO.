# v1.12.0-test.19

## 安全改善
- Email 註冊與重設密碼流程新增已知外洩密碼檢查。
- 採用 Pwned Passwords range API 的 k-anonymity 查詢方式；完整密碼與完整 SHA-1 雜湊不會送到 TABLO 伺服器或外部查詢服務。
- 查詢失敗時會阻止表單繼續送出，避免在未完成檢查時放行。

## 驗證
- GitHub Actions：依賴安全稽核、TypeScript、Next.js production build、production smoke test 全數通過。
- Vercel Preview：部署狀態 READY。

## 已知限制
- 此檢查只套用於 TABLO 的 Email 註冊與重設密碼表單；直接呼叫 Supabase Auth API 仍可繞過。
- 這不是 Supabase Auth 伺服器端 leaked-password enforcement 的替代品。
- 真實帳號登入、郵件寄送、Google OAuth 與會員上傳／下載仍待瀏覽器端驗收。
