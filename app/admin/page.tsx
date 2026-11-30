import Link from 'next/link';
import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
export const dynamic='force-dynamic';
export default async function AdminDashboard(){
 const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();
 const [songs,reports,users,updates,requests,audits]=await Promise.all([
  db.from('songs').select('id',{count:'exact',head:true}),
  db.from('reports').select('id',{count:'exact',head:true}).eq('status','pending'),
  db.from('profiles').select('id',{count:'exact',head:true}),
  db.from('announcements').select('id',{count:'exact',head:true}),
  db.from('account_requests').select('id',{count:'exact',head:true}).in('status',['pending','processing']),
  db.from('admin_audit_logs').select('id',{count:'exact',head:true})
 ]);
 const cards=[['全部作品',songs.count??0,'/admin/songs'],['待處理檢舉',reports.count??0,'/admin/reports'],['會員數',users.count??0,'/admin/users'],['更新公告',updates.count??0,'/admin/updates'],['回饋與建議','收件匣','/admin/feedback'],['Lounge 留言審核','管理','/admin/lounge'],['資料權利申請',requests.count??0,'/admin/requests'],['管理操作紀錄',audits.count??0,'/admin/audit'],['更新日誌','內部','/admin/dev-log'],['測試樂譜實驗室','內部','/test-sheet'],['網站設定','管理','/admin/settings']];
 return <section><span className="tag">TABLO. CONTROL ROOM</span><h1 className="serif" style={{fontSize:42}}>管理員後台</h1><p className="muted">登入身分：{user.email}</p><div className="gridcards" style={{marginTop:24}}>{cards.map(([label,count,href])=><Link className="panel" href={String(href)} key={String(href)}><div className="muted" style={{fontSize:13}}>{label}</div><div className="serif" style={{fontSize:38,marginTop:8}}>{count}</div><div style={{fontSize:12,textDecoration:'underline',marginTop:12}}>進入管理 →</div></Link>)}</div></section>;
}
