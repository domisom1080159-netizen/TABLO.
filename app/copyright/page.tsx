import Link from 'next/link';
import {getPublicContactSettings} from '@/lib/public-contact-settings';
export const metadata={title:'著作權與下架申請｜TABLO.',description:'檢舉疑似侵權吉他譜與申請內容下架。'};
export default async function Copyright(){
 const {contactEmail,copyrightEmail}=await getPublicContactSettings();
 const email=copyrightEmail||contactEmail;
 return <article className="panel" style={{maxWidth:820,margin:'auto'}}>
  <span className="tag">COPYRIGHT & TAKEDOWN</span><h1 className="serif" style={{fontSize:38}}>著作權與下架申請</h1>
  <p>請勿上傳你沒有權利分享的樂譜、掃描檔或其他受保護內容。平台不因使用者投稿而取得該內容的著作權。</p>
  <h2>如何提出檢舉</h2><ol style={{lineHeight:2}}><li>開啟涉嫌侵權的作品頁面。</li><li>點選「檢舉此作品」，選擇「疑似侵犯著作權」。</li><li>提供作品連結、權利人身分、權利依據及具體說明。</li></ol>
  <h2>權利人聯絡方式</h2>
  {email?<p>請寄信至 <a href={`mailto:${email}?subject=TABLO.%20%E8%91%97%E4%BD%9C%E6%AC%8A%E4%B8%8B%E6%9E%B6%E7%94%B3%E8%AB%8B`}>{email}</a>，並提供涉嫌侵權作品連結、權利人身分與聯絡方式、權利依據、具體侵權說明及聲明。</p>:<p className="muted">站長尚未設定著作權申訴 Email。請先透過作品頁的「檢舉此作品」提交一般檢舉；正式上線前必須由站長在管理後台設定申訴信箱。</p>}
  <h2>內容處理</h2><p>平台會檢視通知內容，必要時暫時隱藏相關作品並向投稿者確認。惡意或重複違規可能導致投稿權限受限。</p>
  <p className="muted" style={{fontSize:12}}>本頁目前為測試版流程說明。正式上線前仍須由站長確認權利人通知、反通知、處理時限與法律聲明程序。</p>
  <Link className="btn secondary" href="/">返回首頁</Link>
 </article>;
}
