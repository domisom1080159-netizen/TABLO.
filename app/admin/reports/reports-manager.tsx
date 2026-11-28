'use client';
import {useState} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
type Report={id:string;reason:string;details:string|null;status:string;created_at:string;song_id:string;songs?:{title:string}|null};
export default function ReportsManager({initial}:{initial:Report[]}){
 const [rows,setRows]=useState(initial);const [message,setMessage]=useState('');
 async function change(id:string,status:string){const {error}=await supabaseBrowser().from('reports').update({status}).eq('id',id);if(error){setMessage(error.message);return;}setRows(v=>v.map(r=>r.id===id?{...r,status}:r));setMessage('檢舉狀態已更新。');}
 return <div style={{display:'grid',gap:12,marginTop:20}}>{rows.map(r=><article className="panel" key={r.id}><div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><strong>{r.reason}</strong><span className="tag">{r.status}</span></div><p>{r.songs?.title||'作品已不存在'}</p><p className="muted" style={{fontSize:12}}>{new Date(r.created_at).toLocaleString('zh-TW')}</p>{r.details&&<p style={{whiteSpace:'pre-wrap'}}>{r.details}</p>}<div style={{display:'flex',gap:8,flexWrap:'wrap'}}><a className="btn secondary" href={`/songs/${r.song_id}`}>查看作品</a><button className="btn secondary" onClick={()=>change(r.id,'reviewed')}>標記已檢視</button><button className="btn" onClick={()=>change(r.id,'resolved')}>標記已處理</button></div></article>)}{!rows.length&&<div className="panel muted">目前沒有檢舉案件。</div>}<p className="muted" role="status">{message}</p></div>;
}
