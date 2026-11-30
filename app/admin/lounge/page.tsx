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
  const [{data,error},{data:reportData,error:reportError}]=await Promise.all([
    db.from('chat_messages').select('id,nickname,content,status,created_at,user_id,moderation_note').order('created_at',{ascending:false}).limit(200),
    db.from('chat_reports').select('id,message_id,reporter_user_id,reason,details,status,created_at').order('created_at',{ascending:false}).limit(200),
  ]);
  const messageIds=Array.from(new Set((reportData||[]).map((report:any)=>report.message_id)));
  const {data:reportedMessages}=messageIds.length?await db.from('chat_messages').select('id,nickname,content').in('id',messageIds):{data:[]};
  const messageMap=new Map((reportedMessages||[]).map((message:any)=>[message.id,message]));
  const reports=(reportData||[]).map((report:any)=>({ ...report, message_nickname:(messageMap.get(report.message_id) as any)?.nickname||'未知會員', message_content:(messageMap.get(report.message_id) as any)?.content||'留言已不存在' }));
  return <section><span className="tag">ADMIN / COMMUNITY</span><h1 className="serif" style={{fontSize:40}}>Lounge 留言管理</h1><p className="muted">留言發布後立即公開；會員檢舉會寄送通知，請管理員人工審核後決定是否全站隱藏。</p>{error||reportError?<div className="panel">無法載入留言或檢舉：{error?.message||reportError?.message}。請確認資料庫 migration 已套用。</div>:<LoungeModeration initial={(data||[]) as any} initialReports={reports as any}/>}</section>;
}
