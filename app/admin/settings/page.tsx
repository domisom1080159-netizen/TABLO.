import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
import SettingsEditor from './settings-editor';
export const dynamic='force-dynamic';
export default async function AdminSettings(){const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();return <SettingsEditor/>}
