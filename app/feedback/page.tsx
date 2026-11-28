'use client';

import { FormEvent, useState } from 'react';

export default function FeedbackPage(){
 const [category,setCategory]=useState('功能建議');
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState('');
 const [notice,setNotice]=useState<'sent'|'saved'|''>('');
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setStatus('');setNotice('');
  try{
   const response=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category,name:name.trim(),email:email.trim(),message:message.trim()})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||'目前無法送出，請稍後再試。');
   setNotice(result.emailSent?'sent':'saved');
   setStatus(result.emailSent?'已成功送出！站長已收到 Email 通知。':'已成功送出並安全保存！目前郵件通知尚未完成設定，站長仍可在管理後台查看。');
   setName('');setEmail('');setMessage('');
  }catch(err){setStatus(err instanceof Error?err.message:'目前無法送出，請稍後再試。');}
  finally{setBusy(false);}
 }
 return <section style={{maxWidth:720,margin:'0 auto'}}>
  <span className="tag">CONTACT TABLO.</span>
  <h1 className="serif" style={{fontSize:40}}>回饋與建議</h1>
  <p className="muted">發現問題、想要新功能，或只是想和站長說說話，都可以在這裡留言。</p>
  <form className="panel" onSubmit={submit} style={{marginTop:20}}>
   <label htmlFor="feedback-category">訊息類型</label>
   <select id="feedback-category" value={category} onChange={e=>setCategory(e.target.value)}>{['功能建議','錯誤回報','樂譜問題','合作洽詢','其他'].map(x=><option key={x}>{x}</option>)}</select>
   <label htmlFor="feedback-name">稱呼（選填）</label><input id="feedback-name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="希望怎麼稱呼你？"/>
   <label htmlFor="feedback-email">聯絡 Email（選填）</label><input id="feedback-email" type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="若希望收到回覆，請留下 Email"/>
   <label htmlFor="feedback-message">內容</label><textarea id="feedback-message" required minLength={5} maxLength={4000} rows={7} value={message} onChange={e=>setMessage(e.target.value)} placeholder="告訴我們你的想法…"/>
   <p className="muted" style={{fontSize:11}}>請勿在訊息中提供密碼或其他敏感資訊。留下 Email 代表同意站長為回覆此訊息而使用該地址。</p>
   <button className="btn" type="submit" disabled={busy}>{busy?'送出中，請稍候…':'送出回饋'}</button>
   {status&&<p role="status" aria-live="polite" style={{fontSize:13,marginTop:12}}>{status}</p>}
  </form>
 </section>;
}
