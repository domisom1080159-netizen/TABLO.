import {getPublicContactSettings} from '@/lib/public-contact-settings';
export const metadata={title:'使用條款｜TABLO.',description:'TABLO. 吉他譜分享平台使用條款。'};
export default async function Terms(){
 const {contactEmail}=await getPublicContactSettings();
 return <article className="panel" style={{maxWidth:820,margin:'auto'}}>
  <span className="tag">TERMS OF SERVICE</span><h1 className="serif" style={{fontSize:38}}>使用條款</h1><p className="muted">最後更新：2026-11-28 · 測試版草案</p>
  <h2>1. 平台定位</h2><p>TABLO. 提供吉他譜資訊分享與整理服務。使用者應遵守適用法律及本條款。</p>
  <h2>2. 帳號責任</h2><p>使用者應提供可正常使用的帳號資訊，妥善保管登入憑證，並對其帳號進行的投稿與操作負責。發現未經授權使用時，應儘速通知平台。</p>
  <h2>3. 投稿與智慧財產權</h2><p>投稿者聲明其有權上傳及分享所提交的內容，不得上傳侵害他人著作權、商標權、隱私權或其他權利的內容。投稿者保留其依法享有的權利，並授予平台為提供、儲存、備份、展示及傳輸服務所必要的非專屬使用許可。上傳內容不代表平台認可其授權狀態。</p>
  <h2>4. 內容管理</h2><p>平台得在收到檢舉、權利人通知或發現違規內容時，暫時隱藏、移除內容或限制帳號功能，並在合理範圍內保留必要紀錄。使用者可透過平台公告的聯絡方式提出說明。</p>
  <h2>5. 服務調整</h2><p>測試期間服務可能中斷、重設或變更。正式上線前將更新本條款並公告生效日期。</p>
  <h2>6. 聯絡與爭議</h2><p>一般聯絡方式：{contactEmail?<a href={`mailto:${contactEmail}`}>{contactEmail}</a>:'站長尚未設定聯絡信箱'}。</p>
  <p>正式上線前仍須補上平台營運者資訊、適用法律、管轄與爭議處理條款，並完成法律審閱。本頁目前是測試草案，不應視為完整法律文件。</p>
 </article>;
}
