import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
import ReportsManager from './reports-manager';
export const dynamic='force-dynamic';
export default async function AdminReports(){const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();const {data}=await db.from('reports').select('id,reason,details,status,created_at,song_id,songs(title)').order('created_at',{ascending:false});return <section><span className="tag">ADMIN / REPORTS</span><h1 className="serif" style={{fontSize:38}}>檢舉管理</h1><ReportsManager initial={(data||[]) as any}/></section>}
