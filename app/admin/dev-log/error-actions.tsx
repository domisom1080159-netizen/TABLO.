'use client';
import {useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
export default function ErrorLogActions({id}:{id:string}){
 const [busy,setBusy]=useState(false);
 async function resolve(){setBusy(true);const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();if(!user){setBusy(false);return;}const {error}=await db.from('app_error_logs').update({resolved_at:new Date().toISOString(),resolved_by:user.id}).eq('id',id);setBusy(false);if(!error)window.location.reload();}
 return <button className="btn secondary" type="button" disabled={busy} onClick={resolve} style={{marginTop:12}}>{busy?'處理中…':'標記為已處理'}</button>;
}