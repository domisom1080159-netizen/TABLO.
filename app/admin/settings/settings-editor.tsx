'use client';
import {useEffect,useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
export default function SettingsEditor(){
 const [enabled,setEnabled]=useState(true);const [msg,setMsg]=useState('載入中…');const [busy,setBusy]=useState(false);
 useEffect(()=>{(async()=>{const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();if(!user){setMsg('請先登入管理員帳號。');return;}const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin'){setMsg('此頁僅限管理員使用。');return;}const {data,error}=await db.from('site_settings').select('value').eq('key','allow_uploads').maybeSingle();if(error){setMsg(error.message);return;}setEnabled(data?.value!==false);setMsg('');})();},[]);
 async function save(){setBusy(true);const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();if(!user){setMsg('登入狀態已失效。');setBusy(false);return;}const {error}=await db.from('site_settings').upsert({key:'allow_uploads',value:enabled,updated_by:user.id},{onConflict:'key'});setMsg(error?.message||'網站設定已儲存。');setBusy(false);}
 return <section className="panel" style={{maxWidth:680,margin:'auto'}}><span className="tag">ADMIN / SETTINGS</span><h1 className="serif" style={{fontSize:36}}>網站設定</h1><p className="muted">可暫停會員投稿；關閉後不會刪除既有作品。</p><label style={{display:'flex',alignItems:'center',gap:10,margin:'22px 0'}}><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} style={{width:18}}/>允許會員上傳新吉他譜</label><button className="btn" disabled={busy||!!msg&&msg!=='載入中…'} onClick={save}>{busy?'儲存中…':'儲存設定'}</button><p className="muted" role="status">{msg}</p></section>;
}
