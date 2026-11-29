'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

const MAX_FILE_SIZE = 15 * 1024 * 1024;

export default function Upload() {
  const [file,setFile]=useState<File|null>(null);
  const [type,setType]=useState<'pdf'|'image'|'text'>('pdf');
  const [sourceMode,setSourceMode]=useState<'uploaded'|'external'>('uploaded');
  const [previewPermission,setPreviewPermission]=useState(false);
  const [previewUrl,setPreviewUrl]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const router=useRouter();

  useEffect(()=>{
    if(!file){setPreviewUrl('');return;}
    const url=URL.createObjectURL(file);
    setPreviewUrl(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy)return;
    const form=new FormData(event.currentTarget);
    setBusy(true);
    setMessage('正在檢查資料…');
    let uploadedPath:string|null=null;
    try {
      const db=supabaseBrowser();
      const {data:{user}}=await db.auth.getUser();
      if(!user){router.push('/login');return;}

      const {data:setting,error:settingError}=await db.from('site_settings').select('value').eq('key','allow_uploads').maybeSingle();
      if(settingError)throw new Error('無法確認投稿狀態，請稍後再試。');
      if(setting?.value===false)throw new Error('站長目前暫停新作品投稿，請稍後再試。');

      const title=String(form.get('title')||'').trim();
      const fileType=String(form.get('type')||'');
      const textContent=String(form.get('text_content')||'').trim();
      if(!title)throw new Error('請填寫歌曲名稱。');
      if(title.length>150)throw new Error('歌曲名稱不可超過 150 個字元。');
      if(sourceMode==='uploaded'&&!['pdf','image','text'].includes(fileType))throw new Error('請選擇有效的譜面類型。');
      if(sourceMode==='external') {
        const sourceUrl=String(form.get('source_url')||'').trim();
        const previewUrl=String(form.get('preview_url')||'').trim();
        const safeHttps=(value:string)=>{try{return new URL(value).protocol==='https:';}catch{return false;}};
        if(!sourceUrl||!safeHttps(sourceUrl))throw new Error('請提供有效的 HTTPS 原始樂譜連結。');
        if(previewPermission&&previewUrl&&!safeHttps(previewUrl))throw new Error('預覽檔案網址必須使用 HTTPS。');
        if(previewPermission&&!previewUrl)throw new Error('你勾選了可預覽，請提供有展示授權的 PDF／圖片直連網址；否則請取消勾選。');
        setMessage('正在建立外部來源索引…');
        const {data:created,error:createError}=await db.from('songs').insert({
          uploader_id:user.id,title,artist:String(form.get('artist')||'').trim(),genre:String(form.get('genre')||'').trim(),difficulty:String(form.get('difficulty')||''),description:String(form.get('description')||'').trim(),status:'published',source_type:'external',source_url:sourceUrl,source_name:String(form.get('source_name')||'').trim()||null,source_author:String(form.get('source_author')||'').trim()||null,preview_url:previewPermission?previewUrl:null,preview_type:previewPermission?String(form.get('preview_type')||'pdf'):null,preview_permission_confirmed:previewPermission,rights_note:String(form.get('rights_note')||'').trim()||null
        }).select('id').single();
        if(createError||!created?.id)throw new Error(createError?.message||'建立外部來源索引失敗。');
        router.push('/songs/'+created.id);router.refresh();return;
      }
      if(sourceMode==='uploaded'&&fileType==='text'&&!textContent)throw new Error('請填寫文字吉他譜。');
      if(fileType!=='text'&&!file)throw new Error('請選擇 PDF 或圖片檔案。');

      if(fileType!=='text'&&file) {
        const ext=file.name.split('.').pop()?.toLowerCase()||'';
        const valid=(fileType==='pdf'&&ext==='pdf'&&file.type==='application/pdf')
          ||(fileType==='image'&&['png','jpg','jpeg'].includes(ext)&&['image/png','image/jpeg'].includes(file.type));
        if(!valid)throw new Error('檔案格式與選擇的譜面類型不符。');
        if(file.size<=0||file.size>MAX_FILE_SIZE)throw new Error('檔案必須大於 0 且不可超過 15MB。');
        uploadedPath=`${user.id}/${crypto.randomUUID()}.${ext}`;
        setMessage('正在上傳檔案…');
        const uploadResult=await db.storage.from('guitar-sheets').upload(uploadedPath,file,{cacheControl:'3600',upsert:false});
        if(uploadResult.error)throw new Error(`檔案上傳失敗：${uploadResult.error.message}`);
      }

      setMessage('正在建立公開作品…');
      const {data:songId,error}=await db.rpc('create_song_with_first_version',{
        p_title:title,
        p_artist:String(form.get('artist')||'').trim(),
        p_genre:String(form.get('genre')||'').trim(),
        p_difficulty:String(form.get('difficulty')||''),
        p_description:String(form.get('description')||'').trim(),
        p_file_path:uploadedPath,
        p_file_type:fileType,
        p_text_content:fileType==='text'?textContent:null,
      });
      if(error||!songId)throw new Error(error?.message||'建立作品失敗，請稍後重試。');
      uploadedPath=null;
      router.push(`/songs/${songId}`);
      router.refresh();
    } catch(error) {
      if(uploadedPath)await supabaseBrowser().storage.from('guitar-sheets').remove([uploadedPath]).catch(()=>undefined);
      setMessage(error instanceof Error?error.message:'發生未知錯誤，請稍後再試。');
    } finally {setBusy(false);}
  }

  return <div className="panel" style={{maxWidth:680,margin:'auto'}}>
    <span className="tag">CONTRIBUTE</span>
    <h1 className="serif" style={{fontSize:34}}>分享你的吉他譜</h1>
    <p className="muted" style={{fontSize:13}}>建議優先上傳 PDF，方便閱讀、列印與分享。PNG／JPG 會保留原始圖片格式，不會自動轉成 PDF；文字譜則保留為文字檔下載。</p>
    <form onSubmit={submit}>
      <label htmlFor="source-mode">投稿方式</label><select id="source-mode" value={sourceMode} onChange={e=>{setSourceMode(e.target.value as 'uploaded'|'external');setFile(null);}}><option value="uploaded">上傳自己有權分享的樂譜檔案</option><option value="external">建立外部來源樂譜索引（不重新上傳檔案）</option></select>
      {sourceMode==='external'&&<div className="panel" style={{margin:'12px 0',display:'grid',gap:8}}><strong>外部來源資料</strong><p className="muted" style={{fontSize:12,margin:0}}>TABLO. 會展示歌曲資訊與原始連結，不會代存來源網站的樂譜檔案。只有你已取得展示授權時，才能提供 PDF／圖片預覽直連。</p><label htmlFor="source-url">原始樂譜頁面連結 *</label><input id="source-url" name="source_url" type="url" placeholder="https://..." required={sourceMode==='external'}/><label htmlFor="source-name">來源網站名稱</label><input id="source-name" name="source_name" maxLength={120} placeholder="例如：作者網站／官方平台"/><label htmlFor="source-author">樂譜作者／編曲者</label><input id="source-author" name="source_author" maxLength={150}/><label htmlFor="rights-note">授權或來源補充</label><textarea id="rights-note" name="rights_note" rows={2} maxLength={1000} placeholder="記錄授權條款、許可頁面或其他來源資訊"/><label style={{display:'flex',gap:9,alignItems:'flex-start'}}><input type="checkbox" checked={previewPermission} onChange={e=>setPreviewPermission(e.target.checked)} style={{width:18,marginTop:2}}/><span>我已取得在 TABLO. 網頁內展示此 PDF／圖片的權利（不是只有來源連結）。</span></label>{previewPermission&&<><label htmlFor="preview-type">預覽格式</label><select id="preview-type" name="preview_type"><option value="pdf">PDF</option><option value="image">圖片</option></select><label htmlFor="preview-url">已獲展示授權的 PDF／圖片直連網址 *</label><input id="preview-url" name="preview_url" type="url" placeholder="https://..." required={previewPermission}/></>}</div>}
      <label htmlFor="upload-title">歌曲名稱 *</label><input id="upload-title" name="title" required maxLength={150}/>
      <label htmlFor="upload-artist">歌手 / 樂團</label><input id="upload-artist" name="artist" maxLength={150}/>
      <label htmlFor="upload-genre">曲風</label><select id="upload-genre" name="genre"><option>流行</option><option>日韓</option><option>英文</option><option>搖滾</option><option>其他</option></select>
      <label htmlFor="upload-difficulty">難度</label><select id="upload-difficulty" name="difficulty"><option>初級</option><option>中級</option><option>進階</option></select>
      {sourceMode==='external'&&<input type="hidden" name="type" value={type}/>}
      {sourceMode==='uploaded'&&<><label htmlFor="upload-type">譜面類型（建議優先選擇 PDF）</label><select id="upload-type" name="type" value={type} onChange={e=>{setType(e.target.value as 'pdf'|'image'|'text');setFile(null);}}><option value="pdf">PDF</option><option value="image">圖片</option><option value="text">文字吉他譜</option></select></>}
      {sourceMode==='uploaded'&&type!=='text'&&<>
        <label htmlFor="upload-file">檔案（PDF / PNG / JPG，15MB 以內；圖片將以原始格式提供下載）</label>
        <input id="upload-file" type="file" accept={type==='pdf'?'.pdf,application/pdf':'.png,.jpg,.jpeg,image/png,image/jpeg'} disabled={busy} onChange={event=>setFile(event.target.files?.[0]||null)}/>
        {file&&<p className="muted" style={{fontSize:12}}>已選擇：{file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
        {previewUrl&&<div className="panel" style={{marginTop:12}}>
          <strong style={{fontSize:12}}>檔案預覽</strong>
          {type==='image'?<img src={previewUrl} alt="吉他譜圖片預覽" style={{display:'block',maxWidth:'100%',maxHeight:420,objectFit:'contain',marginTop:10}}/>:<iframe src={previewUrl} title="PDF 吉他譜預覽" style={{width:'100%',height:420,border:0,marginTop:10}}/>}
        </div>}
      </>}
      {sourceMode==='uploaded'&&<><label htmlFor="upload-text">文字吉他譜（選擇文字格式時必填）</label><textarea id="upload-text" name="text_content" rows={8} placeholder={'E|---0---|\nB|---1---|\nG|---0---|'}/></>}
      <label htmlFor="upload-description">備註</label><textarea id="upload-description" name="description" rows={3} maxLength={2000}/>
      <p className="muted" style={{fontSize:12}}>{sourceMode==='external'?'請確認原始連結有效。只有取得展示授權時才能啟用站內 PDF／圖片預覽；外部來源索引將立即公開。':'發布前請再次確認譜面正確、檔案可正常開啟，且你具有分享權利。作品提交後將立即公開。'}</p>
      <button className="btn" type="submit" disabled={busy}>{busy?'處理中…請勿關閉頁面':sourceMode==='external'?'建立外部樂譜索引':'發布吉他譜'}</button>
      {busy&&<progress aria-label="投稿處理中" style={{width:'100%',marginTop:10}}/>}
      <p className="muted" role="status" aria-live="polite" style={{fontSize:12}}>{message}</p>
    </form>
  </div>;
}
