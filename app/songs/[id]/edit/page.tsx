'use client';

import { useEffect,useState } from 'react';
import { useParams,useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

const MAX_FILE_SIZE=15*1024*1024;
export default function EditSong(){
 const {id}=useParams<{id:string}>();
 const router=useRouter();
 const db=supabaseBrowser();
 const [song,setSong]=useState<any>(null);
 const [current,setCurrent]=useState<any>(null);
 const [busy,setBusy]=useState(false);
 const [msg,setMsg]=useState('');
 const [file,setFile]=useState<File|null>(null);

 useEffect(()=>{
  let active=true;
  (async()=>{
   const {data:{user}}=await db.auth.getUser();
   if(!user){router.replace('/login');return;}
   const {data,error}=await db.from('songs').select('*').eq('id',id).single();
   if(error||!data){if(active)setMsg('找不到作品，或你沒有編輯權限。');return;}
   const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
   if(data.uploader_id!==user.id&&role?.role!=='admin'){if(active)setMsg('你沒有編輯這份作品的權限。');return;}
   let version=null;
   if(data.current_version_id){const result=await db.from('song_versions').select('*').eq('id',data.current_version_id).maybeSingle();version=result.data;}
   if(active){setSong(data);setCurrent(version);}
  })().catch(error=>{if(active)setMsg(error instanceof Error?error.message:'載入作品失敗。');});
  return ()=>{active=false;};
 },[id,router,db]);

 async function save(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!song||busy)return;
  const formElement=event.currentTarget;
  const fd=new FormData(formElement);
  const title=String(fd.get('title')||'').trim();
  const textContent=String(fd.get('text_content')||'').trim();
  if(!title||title.length>150){setMsg('歌曲名稱必須為 1–150 個字元。');return;}
  if(textContent.length>30000){setMsg('文字吉他譜不可超過 30,000 個字元。');return;}
  if(current?.file_type==='text'&&textContent.length===0&&!file){setMsg('文字吉他譜不能留空。');return;}
  if(file){
   const ext=file.name.split('.').pop()?.toLowerCase()||'';
   const valid=(ext==='pdf'&&file.type==='application/pdf')||(['png','jpg','jpeg'].includes(ext)&&['image/png','image/jpeg'].includes(file.type));
   if(!valid||file.size===0||file.size>MAX_FILE_SIZE){setMsg('檔案格式不符或檔案超過 15MB。');return;}
  }

  const originalText=String(current?.text_content||'').trim();
  const textChanged=textContent!==originalText;
  const createVersion=!!file||(!!textContent&&current?.file_type!=='text')||(current?.file_type==='text'&&textChanged);
  const capoValue=String(fd.get('capo')||'').trim();
  const capo=capoValue===''?null:Number(capoValue);
  if(capo!==null&&(!Number.isInteger(capo)||capo<0||capo>24)){setMsg('Capo 必須介於 0–24。');return;}

  setBusy(true);setMsg('正在儲存…');
  let path:string|null=null;
  try{
   const {data:{user}}=await db.auth.getUser();
   if(!user)throw new Error('登入狀態已失效，請重新登入。');
   const patch={
    title,artist:String(fd.get('artist')||'').trim().slice(0,150),
    genre:String(fd.get('genre')||'').trim().slice(0,80),
    difficulty:String(fd.get('difficulty')||'初級'),
    tuning:String(fd.get('tuning')||'').trim().slice(0,80),
    capo,description:String(fd.get('description')||'').trim().slice(0,2000)
   };
   const {error:patchError}=await db.from('songs').update(patch).eq('id',id);
   if(patchError)throw new Error(patchError.message);

   if(createVersion){
    if(file){
     const ext=file.name.split('.').pop()?.toLowerCase()||'';
     path=`${user.id}/${crypto.randomUUID()}.${ext}`;
     const upload=await db.storage.from('guitar-sheets').upload(path,file,{upsert:false,cacheControl:'3600'});
     if(upload.error)throw new Error(`檔案上傳失敗：${upload.error.message}`);
    }
    const fileType=file?(file.name.toLowerCase().endsWith('.pdf')?'pdf':'image'):'text';
    const version=await db.rpc('publish_song_version',{
     p_song_id:id,p_file_path:path,p_file_type:fileType,
     p_text_content:file?null:textContent,
     p_change_note:String(fd.get('change_note')||'更新樂譜').trim().slice(0,500)
    });
    if(version.error)throw new Error('作品資料已更新，但新版本建立失敗：'+version.error.message);
   }
   setMsg('已儲存更新！');
   router.push(`/songs/${id}`);
   router.refresh();
  }catch(error){
   if(path)await db.storage.from('guitar-sheets').remove([path]).catch(()=>undefined);
   setMsg(error instanceof Error?error.message:'儲存失敗，請稍後再試。');
  }finally{setBusy(false);}
 }

 async function remove(){
  if(busy||!confirm('確定刪除這份作品及所有版本？此操作無法復原。'))return;
  setBusy(true);setMsg('正在整理作品檔案…');
  try{
   const {data:versions,error:versionsError}=await db.from('song_versions').select('file_path').eq('song_id',id);
   if(versionsError)throw new Error('無法讀取作品檔案紀錄：'+versionsError.message);
   const paths=(versions||[]).map(version=>version.file_path).filter(Boolean) as string[];
   if(paths.length){
    const {error:storageError}=await db.storage.from('guitar-sheets').remove(paths);
    if(storageError)throw new Error('原始檔案刪除失敗，作品尚未刪除：'+storageError.message);
   }
   const {error}=await db.from('songs').delete().eq('id',id);
   if(error)throw new Error('檔案已移除，但作品資料刪除失敗：'+error.message);
   router.push('/my');router.refresh();
  }catch(error){setMsg(error instanceof Error?error.message:'刪除失敗。');}
  finally{setBusy(false);}
 }

 if(!song)return <div className="panel">{msg||'載入作品資料…'}</div>;
 return <section className="panel" style={{maxWidth:720,margin:'auto'}}>
  <span className="tag">EDIT YOUR SHEET</span><h1 className="serif" style={{fontSize:34}}>編輯吉他譜</h1>
  <form onSubmit={save}>
   <label htmlFor="edit-title">歌曲名稱 *</label><input id="edit-title" name="title" defaultValue={song.title} required maxLength={150}/>
   <label htmlFor="edit-artist">歌手 / 樂團</label><input id="edit-artist" name="artist" defaultValue={song.artist||''} maxLength={150}/>
   <label htmlFor="edit-genre">曲風</label><input id="edit-genre" name="genre" defaultValue={song.genre||''} maxLength={80}/>
   <label htmlFor="edit-difficulty">難度</label><select id="edit-difficulty" name="difficulty" defaultValue={song.difficulty||'初級'}><option>初級</option><option>中級</option><option>進階</option></select>
   <label htmlFor="edit-tuning">調弦</label><input id="edit-tuning" name="tuning" defaultValue={song.tuning||''} placeholder="E A D G B E" maxLength={80}/>
   <label htmlFor="edit-capo">Capo</label><input id="edit-capo" name="capo" type="number" min="0" max="24" defaultValue={song.capo??''}/>
   <label htmlFor="edit-description">備註</label><textarea id="edit-description" name="description" rows={3} defaultValue={song.description||''} maxLength={2000}/>
   <hr style={{borderColor:'var(--line)',margin:'20px 0'}}/><h2>更新樂譜檔案（選填）</h2>
   <p className="muted" style={{fontSize:12}}>選擇新檔案會建立下一個版本，原本版本保留。支援 PDF、PNG、JPG，15MB 以內。</p>
   <input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={busy} onChange={e=>setFile(e.target.files?.[0]||null)}/>
   {file&&<p className="muted" style={{fontSize:12}}>已選擇：{file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
   <label htmlFor="edit-text">文字吉他譜（若要更新文字譜，請填寫）</label><textarea id="edit-text" name="text_content" rows={7} maxLength={30000} defaultValue={current?.file_type==='text'?current.text_content||'':''} placeholder={'E|---0---|\nB|---1---|\nG|---0---|'}/>
   <label htmlFor="edit-change-note">版本更新說明</label><input id="edit-change-note" name="change_note" maxLength={500} placeholder="例如：修正副歌和弦"/>
   <div style={{display:'flex',gap:10,marginTop:20,flexWrap:'wrap'}}>
    <button className="btn" disabled={busy}>{busy?'儲存中…':'儲存變更'}</button>
    <button type="button" className="btn secondary" disabled={busy} onClick={()=>router.push(`/songs/${id}`)}>取消</button>
    <button type="button" className="btn secondary" disabled={busy} onClick={remove} style={{marginLeft:'auto'}}>刪除作品</button>
   </div>
   {busy&&<progress aria-label="儲存中" style={{width:'100%',marginTop:10}}/>}
   <p className="muted" role="status" aria-live="polite">{msg}</p>
  </form>
 </section>;
}
