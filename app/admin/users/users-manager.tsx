'use client';
import {useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
type Member={id:string;username:string|null;created_at:string;is_suspended:boolean;role:string};
export default function UsersManager({initial,currentUserId}:{initial:Member[];currentUserId:string}){
 const [rows,setRows]=useState(initial);const [busy,setBusy]=useState<string|null>(null);const [message,setMessage]=useState('');
 async function toggle(m:Member){const next=!m.is_suspended;if(!confirm(next?'確定停權此會員？停權後無法投稿、編輯或檢舉。':'確定恢復此會員權限？'))return;setBusy(m.id);const {error}=await supabaseBrowser().from('profiles').update({is_suspended:next}).eq('id',m.id);if(error)setMessage(error.message);else{setRows(v=>v.map(x=>x.id===m.id?{...x,is_suspended:next}:x));setMessage('會員狀態已更新。');}setBusy(null);}
 return <div style={{display:'grid',gap:10,marginTop:20}}>{rows.map(m=><article className="panel" key={m.id}><div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'center'}}><div><strong>{m.username||'未設定暱稱'}</strong><span className="tag" style={{marginLeft:8}}>{m.role}</span><span className="tag" style={{marginLeft:8}}>{m.is_suspended?'已停權':'正常'}</span><div className="muted" style={{fontSize:11,marginTop:6}}>加入日期：{new Date(m.created_at).toLocaleDateString('zh-TW')}</div><div className="muted" style={{fontSize:10,marginTop:4}}>UID：{m.id}</div></div><button className="btn secondary" disabled={!!busy||m.id===currentUserId||m.role==='admin'} onClick={()=>toggle(m)}>{busy===m.id?'處理中…':m.is_suspended?'恢復會員':'停權會員'}</button></div></article>)}{!rows.length&&<div className="panel muted">目前沒有會員。</div>}<p className="muted" role="status">{message}</p></div>;
}
