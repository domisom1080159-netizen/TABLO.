import {getPublicContactSettings} from '@/lib/public-contact-settings';
export const metadata={title:'使用說明與常見問題｜TABLO.',description:'TABLO. 吉他譜搜尋、投稿、收藏與版本管理說明。'};
const faqs=[
 ['Google 登入為什麼可能失敗？','Google Provider 必須先由站長在 Supabase 啟用，並設定 Google Cloud OAuth Client ID、Client Secret 與回呼網址。設定步驟請參考專案的 docs/GOOGLE-OAUTH-SETUP.md。'],
 ['如何搜尋吉他譜？','在首頁輸入歌名或歌手，也可以用曲風、難度篩選，並依最新、最早或歌名排序。'],
 ['如何投稿？','註冊並登入後，前往「上傳樂譜」，可提交 PDF、PNG、JPG 或文字吉他譜。單一檔案上限 15MB，投稿會立即公開。'],
 ['如何更新已投稿的樂譜？','在會員中心的「我的作品」開啟編輯頁。更新檔案會建立新版本，舊版本仍會保留。'],
 ['如何收藏作品？','登入後在樂譜頁按「收藏樂譜」，即可在會員中心查看或取消收藏。'],
 ['可以還原舊版本嗎？','作品作者或管理員可在樂譜頁的版本紀錄中，將舊版本恢復為目前版本。'],
 ['如何回報錯誤或侵權內容？','在作品頁按「檢舉此作品」，選擇原因並提供具體說明。著作權人也可查看「著作權與下架申請」頁面。'],
 ['如何下載個人資料？','登入後到會員中心的「資料權利」，可下載自己的 JSON 資料副本。PDF／圖片原始檔需在各作品頁另行下載。'],
 ['如何申請刪除帳號？','在會員中心的「資料權利」提出帳號刪除申請；目前由管理員人工確認處理，不會立即自動刪除。'],
];
export default async function Help(){
 const {contactEmail}=await getPublicContactSettings();
 return <section style={{maxWidth:820,margin:'auto'}}>
  <span className="tag">HELP CENTER</span><h1 className="serif" style={{fontSize:40}}>使用說明</h1>
  <p className="muted">常見操作與問題整理。{contactEmail?<>需要協助？請寄信至 <a href={`mailto:${contactEmail}`}>{contactEmail}</a>。</>:'站長尚未設定客服聯絡信箱。'}</p>
  <div style={{display:'grid',gap:12,marginTop:24}}>{faqs.map(([q,a])=><article className="panel" key={q}><h2 style={{fontSize:17,margin:'0 0 8px'}}>{q}</h2><p className="muted" style={{fontSize:13,lineHeight:1.8,margin:0}}>{a}</p></article>)}</div>
 </section>;
}
