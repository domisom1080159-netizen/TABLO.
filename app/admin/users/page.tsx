import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
export const dynamic='force-dynamic';
export default async function AdminUsers(){
 const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();
 const [{data:profiles},{data:roles}]=await Promise.all([
  db.from('profiles').select('id,username,avatar_url,created_at').order('created_at',{ascending:false}),
  db.from('user_roles').select('user_id,role')
 ]);
 const roleMap=new Map((roles||[]).map(r=>[r.user_id,r.role]));
 return <section><span className="tag">ADMIN / MEMBERS</span><h1 className="serif" style={{fontSize:38}}>會員管理</h1><p className="muted">此頁提供會員資料與角色查閱。管理員授權僅能由站長透過 Supabase SQL Editor 執行，避免會員自行提升權限。</p><div style={{display:'grid',gap:10,marginTop:20}}>{(profiles||[]).map(p=><article className="panel" key={p.id}><strong>{p.username||'未設定暱稱'}</strong><span className="tag" style={{marginLeft:8}}>{roleMap.get(p.id)||'member'}</span><div className="muted" style={{fontSize:11,marginTop:6}}>加入日期：{new Date(p.created_at).toLocaleDateString('zh-TW')}</div><div className="muted" style={{fontSize:10,marginTop:4}}>UID：{p.id}</div></article>)}</div>{!profiles?.length&&<div className="panel muted">目前沒有會員。</div>}</section>;
}
