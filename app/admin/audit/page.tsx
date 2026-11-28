import { redirect, notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';
export const dynamic='force-dynamic';
export default async function AdminAudit(){
 const db=await supabaseServer();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
 if(role?.role!=='admin')notFound();
 const {data:logs,error}=await db.from('admin_audit_logs').select('id,actor_id,action,entity_table,entity_key,before_data,after_data,created_at').order('created_at',{ascending:false}).limit(200);
 if(error)return <section className="panel"><h1 className="serif">管理操作紀錄</h1><p className="muted">目前無法載入稽核紀錄，請稍後再試。</p></section>;
 const ids=[...new Set((logs||[]).map(row=>row.actor_id).filter(Boolean))] as string[];
 const {data:profiles}=ids.length?await db.from('profiles').select('id,username').in('id',ids):{data:[]};
 const names=new Map((profiles||[]).map(profile=>[profile.id,profile.username]));
 return <section><span className="tag">ADMIN / AUDIT</span><h1 className="serif" style={{fontSize:38}}>管理操作紀錄</h1><p className="muted">最近 200 筆管理員變更紀錄。一般會員操作不會寫入此稽核表。</p>
 <div style={{display:'grid',gap:10,marginTop:20}}>{(logs||[]).map(log=><article className="panel" key={log.id}>
  <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><strong>{log.action.toUpperCase()} · {log.entity_table}</strong><span className="muted" style={{fontSize:11}}>{new Date(log.created_at).toLocaleString('zh-TW')}</span></div>
  <p className="muted" style={{fontSize:12}}>操作者：{names.get(log.actor_id||'')||'管理員'} · 對象：{log.entity_key||'—'}</p>
  <details><summary style={{cursor:'pointer',fontSize:12}}>查看變更內容</summary><div className="gridcards" style={{marginTop:10}}><div><strong style={{fontSize:12}}>變更前</strong><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:10,maxHeight:220,overflow:'auto'}}>{JSON.stringify(log.before_data,null,2)||'—'}</pre></div><div><strong style={{fontSize:12}}>變更後</strong><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:10,maxHeight:220,overflow:'auto'}}>{JSON.stringify(log.after_data,null,2)||'—'}</pre></div></div></details>
 </article>)}
 {(!logs||!logs.length)&&<div className="panel muted">目前尚無管理操作紀錄。之後的管理員修改會自動寫入。</div>}</div></section>;
}
