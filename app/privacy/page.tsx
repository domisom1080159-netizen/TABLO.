import {getPublicContactSettings} from '@/lib/public-contact-settings';
export const metadata={title:'隱私政策｜TABLO.',description:'TABLO. 如何處理會員帳號與使用資料。'};
export default async function Privacy(){
 const {contactEmail}=await getPublicContactSettings();
 return <article className="panel" style={{maxWidth:820,margin:'auto'}}>
  <span className="tag">PRIVACY POLICY</span><h1 className="serif" style={{fontSize:38}}>隱私政策</h1><p className="muted">最後更新：2026-11-28 · 測試版草案</p>
  <h2>1. 蒐集的資料</h2><p>依功能需要，平台可能處理 Email、會員顯示名稱、頭像網址、投稿作品、收藏、檢舉內容、資料權利申請及必要的登入工作階段資料。</p>
  <h2>2. 使用目的</h2><p>資料用於建立與維護會員帳號、提供投稿和收藏功能、處理檢舉、維護平台安全及回應使用者請求。</p>
  <h2>3. 公開資訊</h2><p>已發布的樂譜、作品標題、歌手、曲風、難度與投稿者公開顯示名稱及頭像可能對訪客公開。密碼不會以明文方式提供給平台管理介面。</p>
  <h2>4. 儲存與第三方服務</h2><p>平台使用 Supabase 提供身分驗證、資料庫及檔案儲存，並使用 Vercel 提供網站部署。資料可能由這些服務供應商依其服務條款處理；正式上線前應補充實際資料處理地區、保留期限、供應商政策連結與跨境傳輸說明。</p>
  <h2>5. 使用者權利</h2><p>會員可透過會員中心更新部分個人資料，並下載 JSON 格式的個人資料副本，內容包括帳號、個人資料、作品資料、文字譜版本、收藏、檢舉與申請紀錄；不包含 PDF／圖片原始檔。會員也可提出帳號刪除申請，由管理員人工確認處理。刪除帳號時，平台會依作業程序清理會員上傳檔案並移除或匿名化相關資料。</p>
  <h2>6. 聯絡方式與政策完整性</h2><p>隱私權聯絡窗口：{contactEmail?<a href={`mailto:${contactEmail}`}>{contactEmail}</a>:'站長尚未設定聯絡信箱'}。</p>
  <p>正式上線前必須補上資料保存期限、Cookie／分析工具使用情況、使用者請求處理時限與政策生效日期，並完成法律審閱。本頁目前是測試草案，不能取代正式法律文件。</p>
 </article>;
}
