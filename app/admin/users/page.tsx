import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
import UsersManager from './users-manager';
export const dynamic='force-dynamic';
export default async function AdminUsers(){
 const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();
 const [{data:profiles},{data:roles}]=await Promise.all([
  db.from('profiles').select('id,username,created_at,is_suspended').order('created_at',{ascending:false}),
  db.from('user_roles').select('user_id,role')
 ]);
 const roleMap=new Map((roles||[]).map(r=>[r.user_id,r.role]));
 const members=(profiles||[]).map(p=>({...p,role:roleMap.get(p.id)||'member'}));
 return <section><span className="tag">ADMIN / MEMBERS</span><h1 className="serif" style={{fontSize:38}}>會員管理</h1><p className="muted">管理會員投稿權限。管理員角色只能由站長透過 Supabase SQL Editor 授權；此頁不提供升級管理員功能。</p><UsersManager initial={members} currentUserId={user.id}/></section>;
}
