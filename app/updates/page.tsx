import { createClient } from '@supabase/supabase-js';
export const revalidate = 0;
const currentVersion = 'v1.12.0-test.19';
const fallback = [
{id:'password-breach-screening',version:currentVersion,title:'註冊與重設密碼新增外洩密碼檢查',category:'安全改善',published_at:'2026-12-08',content:'使用 Email 註冊或重設密碼時，系統會額外檢查密碼是否出現在已知資料外洩清單中，提醒你避開已知高風險密碼。這是表單端的額外檢查，並非 Supabase Auth 的完整伺服器端強制防護。'},
{id:'external-form-fix',version:'v1.12.0-test.15',title:'修正外部樂譜索引投稿流程',category:'修正',published_at:'2026-11-30',content:'修正建立外部來源索引時，表單未選擇檔案格式而被錯誤阻擋的問題。'},
{id:'external-sheets',version:'v1.12.0-test.15',title:'新增外部來源樂譜索引',category:'新功能',published_at:'2026-11-30',content:'現在可以建立外部樂譜索引，展示歌曲資訊與原始來源連結。只有取得展示授權的 PDF／圖片，才會在 TABLO. 頁面內提供預覽。'},
{id:'pdf',version:currentVersion,title:'樂譜下載支援 PDF 優先',category:'改善',published_at:'2026-11-29',content:'樂譜頁面會清楚標示 PDF 檔案，方便閱讀、列印與分享。PNG／JPG 圖片維持原始格式下載，文字譜也可保留為 TXT 檔。'},
{id:'lounge',version:currentVersion,title:'首頁新增 TABLO. Lounge 聊天室',category:'新功能',published_at:'2026-11-29',content:'會員可以使用自己的暱稱立即發布留言。其他會員可檢舉不妥內容；留言會標示「待人工審核」，管理員收到通知後會進行人工審核。'},
{id:'feedback',version:currentVersion,title:'回饋與建議更容易使用',category:'改善',published_at:'2026-11-29',content:'新增固定的回饋入口與清楚的送出狀態，讓你更容易回報問題或提出想法。'}
];
export default async function Updates(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 let data:any[]=[];
 if(url&&key){const {data:rows}=await createClient(url,key).from('announcements').select('id,version,title,category,content,published_at').eq('is_published',true).order('published_at',{ascending:false});data=rows||[];}
 if(!data.length)data=fallback;
 else if(!data.some(a=>a.id==='password-breach-screening'))data=[fallback[0],...data];
 return <><span className="tag">TABLO. / NEWS</span><h1 className="serif" style={{fontSize:'clamp(34px, 6vw, 48px)'}}>更新公告</h1><p className="muted">只分享與使用體驗有關的新功能與改善。</p><div style={{display:"flex",alignItems:"center",gap:9,marginTop:14}}><span className="tag">目前測試版本</span><strong style={{fontSize:13,letterSpacing:".04em"}}>{currentVersion}</strong></div><div style={{display:'grid',gap:14,marginTop:24}}>{data.map(a=><article className="panel" key={a.id}><div style={{display:"flex",gap:7,flexWrap:"wrap",alignItems:"center"}}><span className="tag">{a.category}</span>{a.version&&<span className="tag">{a.version}</span>}</div><h2 style={{marginBottom:5}}>{a.title}</h2><div className="muted" style={{fontSize:12}}>{new Date(a.published_at).toLocaleDateString('zh-TW')}</div><div style={{whiteSpace:'pre-wrap',lineHeight:1.9,marginTop:14}}>{a.content}</div></article>)}</div></>;
}
