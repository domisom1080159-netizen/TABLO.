'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

type Row = { id:string; nickname:string; content:string; status:string; created_at:string; user_id:string; moderation_note:string|null };
export default function LoungeModeration({ initial }: { initial:Row[] }) {
  const [rows,setRows]=useState(initial);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState('');
  async function moderate(id:string,status:'approved'|'rejected'|'hidden') {
    setBusy(id);setNotice('');
    const db=supabaseBrowser();
    const {data:{user}}=await db.auth.getUser();
    if(!user){setNotice('登入狀態已失效，請重新登入。');setBusy('');return;}
    const {error}=await db.from('chat_messages').update({status,moderated_by:user.id,moderated_at:new Date().toISOString()}).eq('id',id);
    if(error)setNotice('更新失敗，請確認管理員權限。');
    else {setRows(current=>current.map(row=>row.id===id?{...row,status}:row));setNotice('留言審核狀態已更新。');}
    setBusy('');
  }
  const pending=rows.filter(row=>row.status==='pending');
  const handled=rows.filter(row=>row.status!=='pending');
  return <div style={{display:'grid',gap:20,marginTop:22}}>
    <section><h2 className="serif" style={{fontSize:25}}>待審核 ({pending.length})</h2>{pending.length?pending.map(row=><article className="panel" key={row.id} style={{marginBottom:12}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><strong>{row.nickname}</strong><span className="muted" style={{fontSize:11}}>{new Date(row.created_at).toLocaleString('zh-TW')}</span></div><p style={{whiteSpace:'pre-wrap',lineHeight:1.8}}>{row.content}</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn" disabled={busy===row.id} onClick={()=>moderate(row.id,'approved')}>通過並公開</button><button className="btn secondary" disabled={busy===row.id} onClick={()=>moderate(row.id,'rejected')}>拒絕</button></div></article>):<div className="panel muted">目前沒有待審核留言。</div>}</section>
    <section><h2 className="serif" style={{fontSize:25}}>已處理留言 ({handled.length})</h2>{handled.slice(0,100).map(row=><article className="panel" key={row.id} style={{marginBottom:10}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><strong>{row.nickname}</strong><span className="tag">{row.status}</span></div><p style={{whiteSpace:'pre-wrap',lineHeight:1.7}}>{row.content}</p>{row.status!=='hidden'&&row.status!=='rejected'&&<button className="btn secondary" onClick={()=>moderate(row.id,'hidden')} disabled={busy===row.id}>隱藏留言</button>}</article>)}</section>
    <p className="muted" role="status">{notice}</p>
  </div>;
}
