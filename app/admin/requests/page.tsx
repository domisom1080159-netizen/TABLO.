import { redirect, notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';
import RequestsManager from './requests-manager';
export const dynamic='force-dynamic';
export default async function AdminRequests(){
 const db=await supabaseServer();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
 if(role?.role!=='admin')notFound();
 const {data:requests}=await db.from('account_requests').select('id,user_id,request_type,message,status,admin_note,created_at').order('created_at',{ascending:false}).limit(200);
 const ids=[...new Set((requests||[]).map(row=>row.user_id))];
 const {data:profiles}=ids.length?await db.from('profiles').select('id,username').in('id',ids):{data:[]};
 const names=new Map((profiles||[]).map(profile=>[profile.id,profile.username]));
 const rows=(requests||[]).map(row=>({...row,profiles:{username:names.get(row.user_id)||null}}));
 return <section><span className="tag">ADMIN / DATA RIGHTS</span><h1 className="serif" style={{fontSize:38}}>資料權利申請</h1><p className="muted">處理會員的資料匯出與帳號刪除申請。完成刪除前，請先確認身分並依平台資料保留政策處理。</p><RequestsManager initial={rows as any}/></section>;
}
