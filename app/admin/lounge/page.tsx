import { redirect, notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';
import LoungeModeration from './lounge-moderation';
export const dynamic='force-dynamic';
export default async function AdminLounge() {
  const db=await supabaseServer();
  const {data:{user}}=await db.auth.getUser();
  if(!user)redirect('/login');
  const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
  if(role?.role!=='admin')notFound();
  const {data,error}=await db.from('chat_messages').select('id,nickname,content,status,created_at,user_id,moderation_note').order('created_at',{ascending:false}).limit(200);
  return <section><span className="tag">ADMIN / COMMUNITY</span><h1 className="serif" style={{fontSize:40}}>Lounge 留言管理</h1><p className="muted">所有新留言預設不公開，通過審核後才會出現在首頁聊天室。</p>{error?<div className="panel">無法載入留言：{error.message}。請先套用 TABLO Lounge 資料庫 migration。</div>:<LoungeModeration initial={(data||[]) as any}/>}</section>;
}
