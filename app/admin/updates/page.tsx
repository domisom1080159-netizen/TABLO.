'use client';
import {useEffect,useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
type Announcement={id:string;version:string;title:string;category:string;content:string;is_published:boolean;published_at:string};
export default function AdminUpdates(){
 const [rows,setRows]=useState<Announcement[]>([]);const [msg,setMsg]=useState('載入中…');const [allowed,setAllowed]=useState(false);const [busy,setBusy]=useState<string|null>(null);
 useEffect(()=>{(async()=>{const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();if(!user){setMsg('請先登入管理員帳號。');return;}const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin'){setMsg('此頁僅限管理員使用。');return;}setAllowed(true);const {data,error}=await db.from('announcements').select('*').order('published_at',{ascending:false});if(error)setMsg(error.message);else{setRows(data||[]);setMsg('');}})();},[]);
 async function publish(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  const form=e.currentTarget;
  const f=new FormData(form);
  setBusy('new');setMsg('');
  try{
   const db=supabaseBrowser();
   const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('登入狀態已失效，請重新登入。');
   const {data,error}=await db.from('announcements').insert({version:f.get('version'),title:f.get('title'),category:f.get('category'),content:f.get('content'),author_id:user.id,is_published:true}).select('*').single();
   if(error)throw new Error(error.message);
   setRows(v=>[data,...v]);setMsg('公告已發布。');form.reset();
  }catch(error){setMsg(error instanceof Error?error.message:'公告發布失敗。');}
  finally{setBusy(null);}
 }
 async function toggle(a:Announcement){setBusy(a.id);const {error}=await supabaseBrowser().from('announcements').update({is_published:!a.is_published}).eq('id',a.id);if(error)setMsg(error.message);else{setRows(v=>v.map(x=>x.id===a.id?{...x,is_published:!x.is_published}:x));setMsg('公告狀態已更新。');}setBusy(null);}
 async function remove(a:Announcement){if(!confirm(`確定刪除「${a.title}」公告？`))return;setBusy(a.id);const {error}=await supabaseBrowser().from('announcements').delete().eq('id',a.id);if(error)setMsg(error.message);else{setRows(v=>v.filter(x=>x.id!==a.id));setMsg('公告已刪除。');}setBusy(null);}
 if(!allowed)return <div className="panel">{msg}</div>;
 return <div className="panel" style={{maxWidth:760,margin:'auto'}}><span className="tag">ADMIN ONLY</span><h1 className="serif" style={{fontSize:34}}>更新公告管理</h1><form onSubmit={publish}><label>版本號</label><input name="version" placeholder="v1.4.0" required/><label>公告標題</label><input name="title" required maxLength={180}/><label>分類</label><select name="category"><option>新功能</option><option>改善</option><option>錯誤修正</option><option>重要通知</option></select><label>更新內容</label><textarea name="content" rows={7} required/><button className="btn" disabled={busy==='new'} style={{marginTop:16}}>{busy==='new'?'發布中…':'發布公告'}</button></form><hr style={{borderColor:'var(--line)',margin:'28px 0'}}/><h2 className="serif" style={{fontSize:25}}>已建立的公告</h2><div style={{display:'grid',gap:12,marginTop:14}}>{rows.map(a=><article className="panel" key={a.id}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><span className="tag">{a.version} · {a.category}</span><span className="muted" style={{fontSize:12}}>{a.is_published?'公開中':'已下架'}</span></div><h3>{a.title}</h3><p style={{whiteSpace:'pre-wrap',fontSize:13}}>{a.content}</p><div style={{display:'flex',gap:8}}><button className="btn secondary" disabled={!!busy} onClick={()=>toggle(a)}>{a.is_published?'下架公告':'重新公開'}</button><button className="btn secondary" disabled={!!busy} onClick={()=>remove(a)}>刪除</button></div></article>)}</div>{!rows.length&&<p className="muted">尚未建立公告。</p>}<p className="muted" role="status">{msg}</p></div>;
}
