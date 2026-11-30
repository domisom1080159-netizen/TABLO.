'use client';
import {useEffect,useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';

export default function SettingsEditor(){
 const [enabled,setEnabled]=useState(true);
 const [msg,setMsg]=useState('載入中…');
 const [busy,setBusy]=useState(false);
 useEffect(()=>{
  let active=true;
  (async()=>{
   const db=supabaseBrowser();
   const {data:{user}}=await db.auth.getUser();
   if(!user){if(active)setMsg('請先登入管理員帳號。');return;}
   const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
   if(role?.role!=='admin'){if(active)setMsg('此頁僅限管理員使用。');return;}
   const {data,error}=await db.from('site_settings').select('key,value').eq('key','allow_uploads').maybeSingle();
   if(error){if(active)setMsg(error.message);return;}
   if(active){setEnabled(data?.value!==false);setMsg('');}
  })().catch(error=>{if(active)setMsg(error instanceof Error?error.message:'載入設定失敗。');});
  return ()=>{active=false;};
 },[]);
 async function save(){
  if(busy)return;
  setBusy(true);setMsg('');
  try{
   const db=supabaseBrowser();
   const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('登入狀態已失效。');
   const {error}=await db.from('site_settings').upsert(
    {key:'allow_uploads',value:enabled,updated_by:user.id},
    {onConflict:'key'}
   );
   if(error)throw new Error(error.message);
   setMsg('投稿設定已儲存。');
  }catch(error){setMsg(error instanceof Error?error.message:'設定儲存失敗。');}
  finally{setBusy(false);}
 }
 return <section className="panel" style={{maxWidth:680,margin:'auto'}}>
  <span className="tag">ADMIN / SETTINGS</span><h1 className="serif" style={{fontSize:36}}>網站設定</h1>
  <p className="muted">管理投稿開關。為保護站長個人資料，網站聯絡與著作權申訴改由站內表單接收，不公開私人 Email。</p>
  <label style={{display:'flex',alignItems:'center',gap:10,margin:'22px 0'}}><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} style={{width:18}}/>允許會員上傳新吉他譜</label>
  <button className="btn" disabled={busy||msg==='載入中…'||msg==='此頁僅限管理員使用。'} onClick={save} style={{marginTop:16}}>{busy?'儲存中…':'儲存設定'}</button>
  <p className="muted" role="status" aria-live="polite">{msg}</p>
 </section>;
}
