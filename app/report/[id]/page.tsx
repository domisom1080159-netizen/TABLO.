'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

const REASONS=['疑似侵犯著作權','內容錯誤或不完整','不適當內容','垃圾或惡意投稿','其他'];

export default function Report() {
  const {id}=useParams<{id:string}>();
  const router=useRouter();
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);

  async function send(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy)return;
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const reason=String(form.get('reason')||'');
    const details=String(form.get('details')||'').trim();
    if(!REASONS.includes(reason)){setMessage('請選擇有效的檢舉原因。');return;}
    if(details.length>2000){setMessage('補充說明不可超過 2,000 個字元。');return;}
    setBusy(true);setMessage('');
    try {
      const db=supabaseBrowser();
      const {data:{user}}=await db.auth.getUser();
      if(!user){router.push('/login');return;}
      const {error}=await db.from('reports').insert({song_id:id,reporter_id:user.id,reason,details});
      if(error){if(error.code==='23505'){setMessage('你已經檢舉過這份作品，管理員正在處理中。');return;}throw new Error(error.message);}
      setMessage('檢舉已送出，感謝協助維護 TABLO.。');
      formElement.reset();
    } catch(error) {
      const dbError=error as {code?:string;message?:string};
      setMessage(dbError.code==='23505'?'你已經檢舉過這份作品，管理員正在處理中。':dbError.message||'檢舉送出失敗，請稍後再試。');
    } finally {setBusy(false);}
  }

  return <section className="panel" style={{maxWidth:620,margin:'auto'}}>
    <span className="tag">COMMUNITY CARE</span>
    <h1 className="serif" style={{fontSize:34}}>檢舉這份吉他譜</h1>
    <p className="muted">請提供具體原因，管理員會進行確認。</p>
    <form onSubmit={send}>
      <label htmlFor="report-reason">檢舉原因</label>
      <select id="report-reason" name="reason" required>{REASONS.map(reason=><option key={reason}>{reason}</option>)}</select>
      <label htmlFor="report-details">補充說明</label>
      <textarea id="report-details" name="details" rows={5} maxLength={2000} placeholder="請描述問題；若涉及著作權，請提供可供查核的資訊。"/>
      <button className="btn" style={{marginTop:16}} disabled={busy}>{busy?'送出中…':'送出檢舉'}</button>
      <p className="muted" role="status" aria-live="polite">{message}</p>
    </form>
  </section>;
}
