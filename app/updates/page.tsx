import { createClient } from '@supabase/supabase-js';
export const revalidate = 0;
const fallback = [
{id:'pdf',title:'樂譜下載支援 PDF 優先',category:'改善',published_at:'2026-11-29',content:'樂譜頁面會清楚標示 PDF 檔案，方便閱讀、列印與分享。PNG／JPG 圖片維持原始格式下載，文字譜也可保留為 TXT 檔。'},
{id:'lounge',title:'首頁新增 TABLO. Lounge 聊天室',category:'新功能',published_at:'2026-11-29',content:'會員可以使用自己的暱稱立即發布留言。其他會員可檢舉不妥內容並先對自己隱藏，管理員收到通知後會進行人工審核。'},
{id:'feedback',title:'回饋與建議更容易使用',category:'改善',published_at:'2026-11-29',content:'新增固定的回饋入口與清楚的送出狀態，讓你更容易回報問題或提出想法。'}
];
export default async function Updates(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 let data:any[]=[];
 if(url&&key){const {data:rows}=await createClient(url,key).from('announcements').select('id,title,category,content,published_at').eq('is_published',true).order('published_at',{ascending:false});data=rows||[];}
 if(!data.length)data=fallback;
 return <><span className="tag">TABLO. / NEWS</span><h1 className="serif" style={{fontSize:'clamp(34px, 6vw, 48px)'}}>更新公告</h1><p className="muted">只分享與使用體驗有關的新功能與改善。</p><div style={{display:'grid',gap:14,marginTop:24}}>{data.map(a=><article className="panel" key={a.id}><span className="tag">{a.category}</span><h2 style={{marginBottom:5}}>{a.title}</h2><div className="muted" style={{fontSize:12}}>{new Date(a.published_at).toLocaleDateString('zh-TW')}</div><div style={{whiteSpace:'pre-wrap',lineHeight:1.9,marginTop:14}}>{a.content}</div></article>)}</div></>;
}