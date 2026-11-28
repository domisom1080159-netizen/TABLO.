import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
import SongsManager from './songs-manager';
export const dynamic='force-dynamic';
export default async function AdminSongs(){const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();const {data}=await db.from('songs').select('id,title,artist,status,created_at,uploader_id').order('created_at',{ascending:false});return <section><span className="tag">ADMIN / SONGS</span><h1 className="serif" style={{fontSize:38}}>作品管理</h1><SongsManager initial={data||[]}/></section>}
