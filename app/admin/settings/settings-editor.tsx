'use client';
import {useEffect,useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';

export default function SettingsEditor(){
 const [enabled,setEnabled]=useState(true);
 const [contactEmail,setContactEmail]=useState('');
 const [copyrightEmail,setCopyrightEmail]=useState('');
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
   const {data,error}=await db.from('site_settings').select('key,value').in('key',['allow_uploads','contact_email','copyright_email']);
   if(error){if(active)setMsg(error.message);return;}
   const values=new Map((data||[]).map(row=>[row.key,row.value]));
   if(active){setEnabled(values.get('allow_uploads')!==false);setContactEmail(typeof values.get('contact_email')==='string'?values.get('contact_email') as string:'');setCopyrightEmail(typeof values.get('copyright_email')==='string'?values.get('copyright_email') as string:'');setMsg('');}
  })().catch(error=>{if(active)setMsg(error instanceof Error?error.message:'載入設定失敗。');});
  return ()=>{active=false;};
 },[]);
 async function save(){
  if(busy)return;
  const validEmail=(value:string)=>!value||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if(!validEmail(contactEmail)||!validEmail(copyrightEmail)){setMsg('請輸入有效的聯絡 Email，或留空稍後設定。');return;}
  setBusy(true);setMsg('');
  try{
   const db=supabaseBrowser();
   const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('登入狀態已失效。');
   const {error}=await db.from('site_settings').upsert([
    {key:'allow_uploads',value:enabled,updated_by:user.id},
    {key:'contact_email',value:contactEmail.trim(),updated_by:user.id},
    {key:'copyright_email',value:copyrightEmail.trim(),updated_by:user.id}
   ],{onConflict:'key'});
   if(error)throw new Error(error.message);
   setMsg('網站設定已儲存。');
  }catch(error){setMsg(error instanceof Error?error.message:'設定儲存失敗。');}
  finally{setBusy(false);}
 }
 return <section className="panel" style={{maxWidth:680,margin:'auto'}}>
  <span className="tag">ADMIN / SETTINGS</span><h1 className="serif" style={{fontSize:36}}>網站設定</h1>
  <p className="muted">管理投稿開關與公開聯絡方式。聯絡信箱會顯示在隱私政策與著作權申訴說明頁。</p>
  <label style={{display:'flex',alignItems:'center',gap:10,margin:'22px 0'}}><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} style={{width:18}}/>允許會員上傳新吉他譜</label>
  <label htmlFor="contact-email">一般聯絡 Email</label><input id="contact-email" type="email" maxLength={254} value={contactEmail} onChange={e=>setContactEmail(e.target.value)} placeholder="例如：hello@example.com"/>
  <label htmlFor="copyright-email">著作權／下架申訴 Email</label><input id="copyright-email" type="email" maxLength={254} value={copyrightEmail} onChange={e=>setCopyrightEmail(e.target.value)} placeholder="例如：copyright@example.com"/>
  <button className="btn" disabled={busy||msg==='載入中…'||msg==='此頁僅限管理員使用。'} onClick={save} style={{marginTop:16}}>{busy?'儲存中…':'儲存設定'}</button>
  <p className="muted" role="status" aria-live="polite">{msg}</p>
 </section>;
}
