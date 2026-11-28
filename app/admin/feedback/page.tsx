import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
export const dynamic='force-dynamic';
export default async function AdminFeedback(){
 const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();
 const {data:items,error}=await db.from('feedback_messages').select('*').order('created_at',{ascending:false}).limit(200);
 return <section><span className="tag">COMMUNITY VOICE</span><h1 className="serif" style={{fontSize:40}}>回饋與建議</h1><p className="muted">會員與訪客送來的訊息，僅管理員可查看。</p>{error&&<div className="panel">無法載入回饋：{error.message}</div>}<div style={{display:'grid',gap:12,marginTop:20}}>{(items||[]).map(item=><article className="panel" key={item.id}><div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><span className="tag">{item.category}</span><span className="muted" style={{fontSize:11}}>{new Date(item.created_at).toLocaleString('zh-TW')}</span></div><h3 style={{marginBottom:5}}>{item.name||'未留姓名'}</h3><p className="muted" style={{fontSize:12}}>{item.email||'未留 Email'}</p><p style={{whiteSpace:'pre-wrap',lineHeight:1.8}}>{item.message}</p>{item.email&&<a className="btn secondary" href={'mailto:'+encodeURIComponent(item.email)+'?subject='+encodeURIComponent('回覆 TABLO. 回饋')}>回覆寄信</a>}</article>)}{!items?.length&&<div className="panel muted">目前還沒有收到回饋。</div>}</div></section>;
}
