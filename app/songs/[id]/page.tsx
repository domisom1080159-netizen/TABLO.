import {createClient} from '@supabase/supabase-js';
import {notFound} from 'next/navigation';
import VersionHistory from './version-history';
import FavoriteButton from './favorite-button';
import SheetViewer from '../../components/sheet-viewer';
export const revalidate=0;
export default async function Song({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)notFound();
 const db=createClient(url,key);
 const {data:s}=await db.from('songs').select('*').eq('id',id).eq('status','published').single();
 if(!s)notFound();
 const {data:versions}=await db.from('song_versions').select('*').eq('song_id',id).order('version_number',{ascending:false});
 const current=versions?.find(v=>v.id===s.current_version_id)||null;
 const history=await Promise.all((versions||[]).map(async v=>{
   let fileUrl:string|null=null;
   if(v.file_path){const {data}=await db.storage.from('guitar-sheets').createSignedUrl(v.file_path,3600);fileUrl=data?.signedUrl||null;}
   return {id:v.id,version_number:v.version_number,file_type:v.file_type,file_extension:v.file_path?.split('.').pop()?.toLowerCase()||null,change_note:v.change_note,created_at:v.created_at,url:fileUrl,text_content:v.text_content,isCurrent:v.id===s.current_version_id};
 }));
 const currentUrl=history.find(v=>v.isCurrent)?.url||null;
 return <article className="panel">
  <span className="tag">{s.genre||'未分類'} · {s.difficulty||'難度未設定'}</span>
  <h1 className="serif" style={{fontSize:42}}>{s.title}</h1>
  <p className="muted">{s.artist}</p>
  <p className="muted" style={{fontSize:12}}>投稿者：<a href={`/members/${s.uploader_id}`} style={{textDecoration:'underline'}}>查看會員頁面</a> · 更新於 {new Date(s.updated_at).toLocaleDateString('zh-TW')}</p>
  {s.source_type==='external'&&<div className="panel" style={{margin:'12px 0',padding:14}}><strong style={{fontSize:13}}>原始樂譜來源</strong><p style={{margin:'6px 0',fontSize:13}}>{s.source_name||'外部網站'}{s.source_author?' · '+s.source_author:''}</p><a href={s.source_url} target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline',fontSize:13,overflowWrap:'anywhere'}}>前往原始樂譜頁面 ↗</a></div>}
  {(s.tuning||s.capo!==null)&&<p className="muted" style={{fontSize:12}}>調弦：{s.tuning||'標準調弦'} · Capo：{s.capo??0}</p>}
  {s.description&&<p>{s.description}</p>}
  {s.source_type==='external'&&s.preview_permission_confirmed&&s.preview_url&&s.preview_type==='pdf'&&<section style={{marginTop:20}}><h2 className="serif" style={{fontSize:22}}>樂譜預覽</h2><iframe src={s.preview_url} title={s.title+' PDF 預覽'} style={{width:'100%',height:'min(78vh,900px)',minHeight:520,border:'1px solid var(--line)',borderRadius:10}} loading="lazy"/><p className="muted" style={{fontSize:11}}>此預覽由投稿者聲明已取得展示授權；原始檔案由外部網站提供。</p></section>}
  {s.source_type==='external'&&s.preview_permission_confirmed&&s.preview_url&&s.preview_type==='image'&&<section style={{marginTop:20}}><h2 className="serif" style={{fontSize:22}}>樂譜預覽</h2><img src={s.preview_url} alt={s.title+' 樂譜預覽'} referrerPolicy="no-referrer" style={{display:'block',maxWidth:'100%',maxHeight:1000,objectFit:'contain',margin:'12px auto',borderRadius:8}}/><p className="muted" style={{fontSize:11}}>此預覽由投稿者聲明已取得展示授權；原始檔案由外部網站提供。</p></section>}
  {s.source_type==='external'&&(!s.preview_permission_confirmed||!s.preview_url)&&<div className="panel muted" style={{marginTop:18}}>此樂譜由外部網站提供。因未確認取得站內展示授權，TABLO. 僅展示歌曲資訊與原始連結，請前往來源網站查看樂譜。</div>}
  <hr style={{borderColor:'var(--line)',margin:'24px 0'}}/>
  {s.source_type!=='external'&&<p className="muted" style={{fontSize:12}}>目前版本：v{current?.version_number||1} · {current?.file_type?.toUpperCase()}</p>}
  <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>{s.source_type!=='external'&&currentUrl&&<a className="btn" href={currentUrl} target="_blank" rel="noreferrer">{current?.file_type==='pdf'?'開啟 PDF':current?.file_type==='image'?'查看原始圖片':'查看文字譜'}</a>}<FavoriteButton songId={s.id}/></div>
  {s.source_type!=='external'&&<SheetViewer title={s.title} fileType={current?.file_type} fileExtension={current?.file_extension} url={currentUrl} textContent={current?.text_content} downloadName={s.title+'.'+(current?.file_extension||(current?.file_type==='pdf'?'pdf':current?.file_type==='image'?'img':'txt'))}/>}
  <div style={{display:'flex',gap:14,marginTop:24,fontSize:13}}>{s.source_type!=='external'&&<a href={`/songs/${s.id}/edit`} style={{textDecoration:'underline'}}>編輯 / 更新作品</a>}<a href={`/report/${s.id}`} style={{textDecoration:'underline'}}>檢舉此作品</a></div>
  <VersionHistory songId={s.id} ownerId={s.uploader_id} versions={history}/>
 </article>;
}
