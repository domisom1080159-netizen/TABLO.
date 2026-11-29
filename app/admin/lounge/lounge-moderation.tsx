'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

type Row = { id:string; nickname:string; content:string; status:string; created_at:string; user_id:string; moderation_note:string|null };
type Report = { id:string; message_id:string; reporter_user_id:string; reason:string; details:string|null; status:string; created_at:string; message_nickname:string; message_content:string };
const reasonLabels:Record<string,string>={spam:'垃圾訊息或廣告',harassment:'騷擾或人身攻擊',hate:'仇恨或歧視言論',privacy:'洩漏個人資料',copyright:'侵害著作權',other:'其他原因'};
export default function LoungeModeration({ initial, initialReports }: { initial:Row[]; initialReports:Report[] }) {
  const [rows,setRows]=useState(initial);
  const [reports,setReports]=useState(initialReports);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState('');
  async function moderate(id:string,status:'approved'|'rejected'|'hidden') {
    setBusy(id);setNotice('');
    const db=supabaseBrowser();
    const {data:{user}}=await db.auth.getUser();
    if(!user){setNotice('登入狀態已失效，請重新登入。');setBusy('');return;}
    const {error}=await db.from('chat_messages').update({status,reported_at:null,moderated_by:user.id,moderated_at:new Date().toISOString()}).eq('id',id);
    if(error)setNotice('更新失敗，請確認管理員權限。');
    else {setRows(current=>current.map(row=>row.id===id?{...row,status}:row));setNotice('留言審核狀態已更新。');}
    setBusy('');
  }
  async function handleReport(report:Report,status:'resolved'|'dismissed',hideMessage:boolean) {
    setBusy(report.id);setNotice('');
    const db=supabaseBrowser();
    const {data:{user}}=await db.auth.getUser();
    if(!user){setNotice('登入狀態已失效，請重新登入。');setBusy('');return;}
    if(hideMessage) {
      const {error}=await db.from('chat_messages').update({status:'hidden',reported_at:null,moderated_by:user.id,moderated_at:new Date().toISOString()}).eq('id',report.message_id);
      if(error){setNotice('隱藏留言失敗，請確認管理員權限。');setBusy('');return;}
      setRows(current=>current.map(row=>row.id===report.message_id?{...row,status:'hidden'}:row));
    }
    const {error}=await db.from('chat_reports').update({status,handled_by:user.id,handled_at:new Date().toISOString()}).eq('id',report.id);
    if(error)setNotice('檢舉狀態更新失敗。');
    else {setReports(current=>current.map(row=>row.id===report.id?{...row,status}:row));setNotice(hideMessage?'已隱藏留言並完成檢舉處理。':'已更新檢舉處理狀態。');}
    setBusy('');
  }
  const pending=rows.filter(row=>row.status==='pending');
  const handled=rows.filter(row=>row.status!=='pending');
  const pendingReports=reports.filter(report=>report.status==='pending');
  return <div style={{display:'grid',gap:24,marginTop:22}}>
    <section><h2 className="serif" style={{fontSize:25}}>待審核留言 ({pending.length})</h2><p className="muted" style={{fontSize:12}}>留言已經公開；此區列出尚未人工審核的留言。管理員可標記審核完成或直接隱藏。</p>{pending.length?pending.map(row=><article className="panel" key={row.id} style={{marginBottom:12}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><strong>{row.nickname}</strong><span className="tag">尚未人工審核</span></div><p style={{whiteSpace:'pre-wrap',lineHeight:1.8}}>{row.content}</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn" disabled={busy===row.id} onClick={()=>moderate(row.id,'approved')} >標記已通過人工審核</button><button className="btn secondary" disabled={busy===row.id} onClick={()=>moderate(row.id,'hidden')} >隱藏留言</button></div></article>):<div className="panel muted">目前沒有尚未人工審核的留言。</div>}</section>
    <section><h2 className="serif" style={{fontSize:25}}>檢舉審核 ({pendingReports.length})</h2><p className="muted" style={{fontSize:12}}>留言遭檢舉後已標示「待人工審核」並維持公開；請人工判斷是否違規。</p>{pendingReports.length?pendingReports.map(report=><article className="panel" key={report.id} style={{marginBottom:12}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><strong>{reasonLabels[report.reason]||report.reason}</strong><span className="tag">待人工審核</span></div><p style={{fontSize:12}}><strong>被檢舉留言：</strong>{report.message_nickname}：{report.message_content}</p>{report.details&&<p className="muted" style={{fontSize:12}}>補充說明：{report.details}</p>}<p className="muted" style={{fontSize:10}}>檢舉時間：{new Date(report.created_at).toLocaleString('zh-TW')}</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn" disabled={busy===report.id} onClick={()=>handleReport(report,'resolved',true)}>確認違規並隱藏</button><button className="btn secondary" disabled={busy===report.id} onClick={()=>handleReport(report,'dismissed',false)}>不成立／維持公開</button></div></article>):<div className="panel muted">目前沒有待處理檢舉。</div>}</section>
    <section><h2 className="serif" style={{fontSize:25}}>已處理留言 ({handled.length})</h2>{handled.slice(0,100).map(row=><article className="panel" key={row.id} style={{marginBottom:10}}><div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><strong>{row.nickname}</strong><span className="tag">{row.status==='approved'?'已通過人工審核':row.status==='hidden'?'已隱藏':'已拒絕'}</span></div><p style={{whiteSpace:'pre-wrap',lineHeight:1.7}}>{row.content}</p>{row.status==='approved'&&<button className="btn secondary" onClick={()=>moderate(row.id,'hidden')} disabled={busy===row.id}>隱藏留言</button>}</article>)}</section>
    <p className="muted" role="status">{notice}</p>
  </div>;
}
