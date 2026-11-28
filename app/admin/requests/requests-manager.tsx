'use client';

import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

type Row={id:string;user_id:string;request_type:'export'|'delete';message:string|null;status:string;admin_note:string|null;created_at:string;profiles:{username:string|null}|null};
export default function RequestsManager({initial}:{initial:Row[]}) {
  const [rows,setRows]=useState(initial);
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState('');
  async function save(row:Row,status:string,note:string) {
    setBusy(row.id);setMessage('');
    const {error}=await supabaseBrowser().from('account_requests').update({status,admin_note:note.trim()||null,updated_at:new Date().toISOString(),handled_at:['completed','rejected'].includes(status)?new Date().toISOString():null}).eq('id',row.id);
    setBusy(null);
    if(error){setMessage('更新失敗：'+error.message);return;}
    setRows(current=>current.map(item=>item.id===row.id?{...item,status,admin_note:note.trim()||null}:item));
    setMessage('申請狀態已更新。');
  }
  return <div style={{display:'grid',gap:12,marginTop:20}}>
    {rows.map(row=><article className="panel" key={row.id}>
      <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><div><span className="tag">{row.request_type==='export'?'資料匯出':'帳號刪除'}</span><h3 style={{margin:'10px 0 4px'}}>{row.profiles?.username||'會員'} · {row.user_id.slice(0,8)}</h3><p className="muted" style={{fontSize:12}}>{new Date(row.created_at).toLocaleString('zh-TW')}</p></div><span className="tag">{row.status}</span></div>
      <p style={{fontSize:13,whiteSpace:'pre-wrap'}}>{row.message||'未提供補充說明'}</p>
      <label htmlFor={`note-${row.id}`}>管理員處理備註</label><textarea id={`note-${row.id}`} rows={2} defaultValue={row.admin_note||''} onChange={e=>setRows(current=>current.map(item=>item.id===row.id?{...item,admin_note:e.target.value}:item))}/>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>
        {['pending','processing','completed','rejected'].map(status=><button key={status} className={row.status===status?'btn':'btn secondary'} disabled={busy===row.id} onClick={()=>save(row,status,row.admin_note||'')}>{status==='pending'?'待處理':status==='processing'?'處理中':status==='completed'?'完成':'不受理'}</button>)}
      </div>
    </article>)}
    {!rows.length&&<div className="panel muted">目前沒有資料權利申請。</div>}
    {message&&<p className="muted" role="status">{message}</p>}
  </div>;
}
