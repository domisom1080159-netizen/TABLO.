import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
export const dynamic='force-dynamic';
type Log={id:string;version:string;title:string;category:string;content:string;created_at:string};
export default async function AdminDevLog(){
 const db=await supabaseServer();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
 if(role?.role!=='admin')notFound();
 const {data,error}=await db.from('admin_dev_logs').select('id,version,title,category,content,created_at').order('created_at',{ascending:false}).limit(100);
 const rows=(data||[]) as Log[];
 return <section><span className="tag">PRIVATE / ADMIN ONLY</span><h1 className="serif" style={{fontSize:40}}>開發更新日誌</h1><p className="muted">僅管理員可見。記錄資料庫變更、部署、測試、維運決策與內部工程進度；不會出現在會員的公開更新公告。</p>{error?<div className="panel">載入失敗：{error.message}</div>:rows.length?<div style={{display:'grid',gap:12,marginTop:20}}>{rows.map(log=><article className="panel" key={log.id}><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><span className="tag">{log.version}</span><span className="tag">{log.category}</span><span className="muted" style={{fontSize:12}}>{new Date(log.created_at).toLocaleString('zh-TW')}</span></div><h2 style={{marginBottom:8}}>{log.title}</h2><p style={{whiteSpace:'pre-wrap',lineHeight:1.85,margin:0}}>{log.content}</p></article>)}</div>:<div className="panel muted" style={{marginTop:20}}>目前尚無內部開發日誌。</div>}</section>;
}
