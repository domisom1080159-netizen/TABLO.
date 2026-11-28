'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

type RequestRow={id:string;request_type:'export'|'delete';status:string;message:string|null;created_at:string};
export default function AccountRequests({userId,initial}:{userId:string;initial:RequestRow[]}) {
  const router=useRouter();
  const [type,setType]=useState<'export'|'delete'>('export');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if(busy)return;
    setBusy(true);setNotice('');
    const {error}=await supabaseBrowser().from('account_requests').insert({user_id:userId,request_type:type,message:message.trim()||null});
    setBusy(false);
    if(error)setNotice(error.code==='23505'?'這類申請已有處理中的案件，請等待管理員處理。':`送出失敗：${error.message}`);
    else {setNotice('申請已送出，管理員會在後台處理。');setMessage('');router.refresh();}
  }
  const statusLabel=(status:string)=>({pending:'待處理',processing:'處理中',completed:'已完成',rejected:'未受理'}[status]||status);
  return <div className="panel" style={{marginTop:12}}>
    <span className="tag">DATA RIGHTS</span><h3 style={{fontSize:18}}>資料匯出／帳號刪除申請</h3>
    <p className="muted" style={{fontSize:12,lineHeight:1.8}}>你可以直接下載自己的 JSON 資料副本（含帳號、作品資料、文字譜版本、收藏及檢舉紀錄；不含 PDF／圖片原始檔），也可以提出帳號刪除申請。刪除申請會由管理員人工確認，不會在送出後立即刪除帳號。</p>
    <a className="btn secondary" href="/api/account/export" style={{display:"inline-flex",marginBottom:14}}>下載我的資料副本（JSON）</a>
    <form onSubmit={submit}>
      <label htmlFor="request-type">申請類型</label><select id="request-type" value={type} onChange={e=>setType(e.target.value as 'export'|'delete')}><option value="export">個人資料匯出</option><option value="delete">帳號刪除</option></select>
      <label htmlFor="request-message">補充說明（選填）</label><textarea id="request-message" rows={3} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="例如希望匯出的資料範圍，或刪除帳號的原因"/>
      <button className="btn secondary" disabled={busy} style={{marginTop:12}}>{busy?'送出中…':'送出申請'}</button>
    </form>
    {notice&&<p role="status" className="muted" style={{fontSize:12}}>{notice}</p>}
    <h4 style={{marginTop:20}}>申請紀錄</h4>
    {initial.length?initial.map(row=><div key={row.id} style={{padding:'10px 0',borderTop:'1px solid var(--line)',fontSize:12,display:'flex',justifyContent:'space-between',gap:12}}><span>{row.request_type==='export'?'資料匯出':'帳號刪除'} · {new Date(row.created_at).toLocaleDateString('zh-TW')}</span><span className="tag">{statusLabel(row.status)}</span></div>):<p className="muted" style={{fontSize:12}}>目前沒有申請紀錄。</p>}
  </div>;
}
