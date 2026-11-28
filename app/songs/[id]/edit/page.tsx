'use client';
import {useEffect,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import {supabaseBrowser} from '@/lib/supabase';
export default function EditSong(){
 const {id}=useParams<{id:string}>(); const router=useRouter(); const db=supabaseBrowser();
 const [song,setSong]=useState<any>(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[file,setFile]=useState<File|null>(null),[current,setCurrent]=useState<any>(null);
 useEffect(()=>{(async()=>{const {data:{user}}=await db.auth.getUser();if(!user){router.replace('/login');return;}const {data,error}=await db.from('songs').select('*').eq('id',id).single();if(error||!data){setMsg('找不到作品，或你沒有編輯權限。');return;}const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(data.uploader_id!==user.id&&role?.role!=='admin'){setMsg('你沒有編輯這份作品的權限。');return;}setSong(data);if(data.current_version_id){const {data:v}=await db.from('song_versions').select('*').eq('id',data.current_version_id).maybeSingle();setCurrent(v);}})();},[id]);
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!song)return;setBusy(true);setMsg('儲存中…');
  const {data:{user}}=await db.auth.getUser();if(!user){setMsg('登入狀態已失效，請重新登入。');setBusy(false);return;}
  const fd=new FormData(e.currentTarget);
  const textContent=String(fd.get('text_content')||'').trim();
  const originalText=String(current?.text_content||'').trim();
  const textChanged=textContent!==originalText;
  const createVersion=!!file||(!!textContent&&current?.file_type!=='text')||(current?.file_type==='text'&&textChanged);
  if(current?.file_type==='text'&&textChanged&&!textContent){setMsg('文字吉他譜不能留空。');setBusy(false);return;}
  let ext='';let path:string|null=null;
  if(file){
   ext=file.name.split('.').pop()?.toLowerCase()||'';
   const mimeOk=(ext==='pdf'&&file.type==='application/pdf')||(['png','jpg','jpeg'].includes(ext)&&['image/png','image/jpeg'].includes(file.type));
   if(!mimeOk||file.size===0||file.size>15*1024*1024){setMsg('檔案格式不符或檔案超過 15MB。');setBusy(false);return;}
  }
  const patch={title:String(fd.get('title')||'').trim(),artist:String(fd.get('artist')||''),genre:String(fd.get('genre')||''),difficulty:String(fd.get('difficulty')||''),tuning:String(fd.get('tuning')||''),capo:fd.get('capo')?Number(fd.get('capo')):null,description:String(fd.get('description')||'')};
  const {error}=await db.from('songs').update(patch).eq('id',id);
  if(error){setMsg(error.message);setBusy(false);return;}
  if(createVersion){
   if(file){path=`${user.id}/${crypto.randomUUID()}.${ext}`;const up=await db.storage.from('guitar-sheets').upload(path,file);if(up.error){setMsg(up.error.message);setBusy(false);return;}}
   const fileType=file?(ext==='pdf'?'pdf':'image'):'text';
   const v=await db.rpc('publish_song_version',{p_song_id:id,p_file_path:path,p_file_type:fileType,p_text_content:file?null:textContent,p_change_note:String(fd.get('change_note')||'更新樂譜')});
   if(v.error){if(path)await db.storage.from('guitar-sheets').remove([path]);setMsg('作品資料已更新，但新版本建立失敗：'+v.error.message);setBusy(false);return;}
  }
  setMsg('已儲存更新！');setBusy(false);router.push(`/songs/${id}`);router.refresh();
 }
 async function remove(){if(!confirm('確定刪除這份作品？此操作無法復原。'))return;const {error}=await db.from('songs').delete().eq('id',id);if(error){setMsg(error.message);return;}router.push('/my');}
 if(!song)return <div className="panel">{msg||'載入作品資料…'}</div>;
 return <section className="panel" style={{maxWidth:720,margin:'auto'}}><span className="tag">EDIT YOUR SHEET</span><h1 className="serif" style={{fontSize:34}}>編輯吉他譜</h1><form onSubmit={save}><label>歌曲名稱 *</label><input name="title" defaultValue={song.title} required maxLength={150}/><label>歌手 / 樂團</label><input name="artist" defaultValue={song.artist||''}/><label>曲風</label><input name="genre" defaultValue={song.genre||''}/><label>難度</label><select name="difficulty" defaultValue={song.difficulty||'初級'}><option>初級</option><option>中級</option><option>進階</option></select><label>調弦</label><input name="tuning" defaultValue={song.tuning||''} placeholder="E A D G B E"/><label>Capo</label><input name="capo" type="number" min="0" max="24" defaultValue={song.capo??''}/><label>備註</label><textarea name="description" rows={3} defaultValue={song.description||''}/><hr style={{borderColor:'var(--line)',margin:'20px 0'}}/><h2>更新樂譜檔案（選填）</h2><p className="muted" style={{fontSize:12}}>選擇新檔案會建立下一個版本，原本版本保留。此處支援 PDF、PNG、JPG，15MB 以內。</p><input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/><label>文字吉他譜（若要更新文字譜，請填寫）</label><textarea name="text_content" rows={7} defaultValue={current?.file_type==='text'?current.text_content||'':''} placeholder="E|---0---|\nB|---1---|\nG|---0---|"/><label>版本更新說明</label><input name="change_note" placeholder="例如：修正副歌和弦"/><div style={{display:'flex',gap:10,marginTop:20,flexWrap:'wrap'}}><button className="btn" disabled={busy}>{busy?'儲存中…':'儲存變更'}</button><button type="button" className="btn secondary" onClick={()=>router.push(`/songs/${id}`)}>取消</button><button type="button" className="btn secondary" onClick={remove} style={{marginLeft:'auto'}}>刪除作品</button></div><p className="muted" role="status">{msg}</p></form></section>
}
