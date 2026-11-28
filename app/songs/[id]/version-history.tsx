'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {supabaseBrowser} from '@/lib/supabase';

type Version = {id:string;version_number:number;file_type:string;change_note:string|null;created_at:string;url:string|null;text_content:string|null;isCurrent:boolean};
export default function VersionHistory({songId,ownerId,versions}:{songId:string;ownerId:string;versions:Version[]}){
 const [canRestore,setCanRestore]=useState(false);
 useEffect(()=>{(async()=>{const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();if(!user)return;if(user.id===ownerId){setCanRestore(true);return;}const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();setCanRestore(role?.role==='admin');})();},[ownerId]);
 const [busy,setBusy]=useState<string|null>(null);const [message,setMessage]=useState('');const router=useRouter();
 async function restore(versionId:string){if(!confirm('確定將這份舊版本設為目前公開版本？舊版本仍會保留。'))return;setBusy(versionId);setMessage('還原中…');const {error}=await supabaseBrowser().rpc('restore_song_version',{p_song_id:songId,p_version_id:versionId});if(error){setMessage(error.message);setBusy(null);return;}setMessage('已切換目前版本。');setBusy(null);router.refresh();}
 return <section style={{marginTop:28}}><h2 className="serif" style={{fontSize:26}}>版本紀錄</h2><p className="muted" style={{fontSize:12}}>每次更新都會保留舊版本；可將舊版本恢復為目前版本。</p><div style={{display:'grid',gap:10,marginTop:14}}>{versions.map(v=><article className="panel" key={v.id} style={{padding:16}}><div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'center'}}><div><strong>v{v.version_number}</strong>{v.isCurrent&&<span className="tag" style={{marginLeft:8}}>目前版本</span>}<div className="muted" style={{fontSize:12,marginTop:5}}>{new Date(v.created_at).toLocaleString('zh-TW')} · {v.file_type.toUpperCase()}</div><div style={{fontSize:13,marginTop:5}}>{v.change_note||'未提供更新說明'}</div></div><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{v.url&&<a className="btn secondary" href={v.url} target="_blank" rel="noreferrer">查看檔案</a>}{canRestore&&!v.isCurrent&&<button className="btn" disabled={!!busy} onClick={()=>restore(v.id)}>{busy===v.id?'還原中…':'恢復此版本'}</button>}</div></div>{v.text_content&&<pre style={{whiteSpace:'pre-wrap',background:'#f0eee6',padding:12,borderRadius:8,marginTop:12,maxHeight:180,overflow:'auto'}}>{v.text_content}</pre>}</article>)}</div><p className="muted" role="status" style={{fontSize:12}}>{message}</p></section>;
}
