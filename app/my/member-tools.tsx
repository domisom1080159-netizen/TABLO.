'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

const MAX_AVATAR_SIZE=2*1024*1024;
export default function MemberTools({ userId, username, avatarUrl }: { userId: string; username: string; avatarUrl: string }) {
  const router=useRouter();
  const [name,setName]=useState(username);
  const [avatar,setAvatar]=useState(avatarUrl);
  const [avatarFile,setAvatarFile]=useState<File|null>(null);
  const [password,setPassword]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);

  async function saveProfile(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(busy)return;
    setBusy(true);setMessage('');
    let newPath:string|null=null;
    try {
      if(!name.trim()||name.trim().length>40)throw new Error('顯示名稱需為 1–40 個字元。');
      const db=supabaseBrowser();
      let nextAvatar=avatar.trim()||null;
      if(avatarFile) {
        const ext=avatarFile.name.split('.').pop()?.toLowerCase()||'';
        const valid=(ext==='png'&&avatarFile.type==='image/png')||(['jpg','jpeg'].includes(ext)&&avatarFile.type==='image/jpeg')||(ext==='webp'&&avatarFile.type==='image/webp');
        if(!valid)throw new Error('頭像僅接受 PNG、JPG 或 WEBP。');
        if(avatarFile.size===0||avatarFile.size>MAX_AVATAR_SIZE)throw new Error('頭像檔案必須大於 0 且不可超過 2MB。');
        newPath=`${userId}/${crypto.randomUUID()}.${ext}`;
        const uploaded=await db.storage.from('member-avatars').upload(newPath,avatarFile,{upsert:false,cacheControl:'3600'});
        if(uploaded.error)throw new Error(uploaded.error.message);
        nextAvatar=db.storage.from('member-avatars').getPublicUrl(newPath).data.publicUrl;
      }
      const {error}=await db.from('profiles').update({username:name.trim(),avatar_url:nextAvatar}).eq('id',userId);
      if(error)throw new Error(error.message);
      setAvatar(nextAvatar||'');setAvatarFile(null);setMessage('個人資料已更新。');router.refresh();
    } catch(error) {
      if(newPath)await supabaseBrowser().storage.from('member-avatars').remove([newPath]);
      setMessage(error instanceof Error?error.message:'個人資料儲存失敗。');
    } finally {setBusy(false);}
  }

  async function changePassword(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(busy)return;
    if(password.length<8){setMessage('密碼至少需要 8 個字元。');return;}
    setBusy(true);setMessage('');
    const {error}=await supabaseBrowser().auth.updateUser({password});
    setBusy(false);setMessage(error?`密碼更新失敗：${error.message}`:'密碼已更新。');
    if(!error)setPassword('');
  }
  async function signOut() {
    if(busy)return;setBusy(true);
    const {error}=await supabaseBrowser().auth.signOut();setBusy(false);
    if(error)setMessage(error.message);else window.location.assign('/');
  }
  return <div className="gridcards">
    <form className="panel" onSubmit={saveProfile}>
      <span className="tag">PROFILE</span><h2 style={{fontSize:19}}>個人資料</h2>
      {avatar&&<img src={avatar} alt="目前會員頭像" width={72} height={72} style={{width:72,height:72,objectFit:'cover',borderRadius:'50%',border:'1px solid var(--line)'}}/>}
      <label htmlFor="member-name">顯示名稱</label><input id="member-name" maxLength={40} value={name} onChange={e=>setName(e.target.value)} required/>
      <label htmlFor="member-avatar-file">上傳頭像（PNG / JPG / WEBP，2MB 以內）</label><input id="member-avatar-file" type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>setAvatarFile(e.target.files?.[0]||null)}/>
      {avatarFile&&<p className="muted" style={{fontSize:11}}>已選擇：{avatarFile.name}</p>}
      <label htmlFor="member-avatar-url">或使用頭像圖片網址</label><input id="member-avatar-url" type="url" value={avatar} onChange={e=>{setAvatar(e.target.value);setAvatarFile(null);}} placeholder="https://…"/>
      <button className="btn" disabled={busy} style={{marginTop:14}}>{busy?'儲存中…':'儲存資料'}</button>
    </form>
    <form className="panel" onSubmit={changePassword}>
      <span className="tag">SECURITY</span><h2 style={{fontSize:19}}>帳號安全</h2>
      <label htmlFor="member-password">設定新密碼</label><input id="member-password" type="password" minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="至少 8 個字元"/>
      <button className="btn secondary" disabled={busy||!password} style={{marginTop:14}}>更新密碼</button>
      <p className="muted" style={{fontSize:11,lineHeight:1.7}}>Google 登入會員也可以在這裡設定密碼，之後即可使用 Email 登入。</p>
    </form>
    <div className="panel">
      <span className="tag">SESSION</span><h2 style={{fontSize:19}}>登入狀態</h2>
      <p className="muted" style={{fontSize:13}}>登出後需要重新登入才能管理作品與收藏。</p>
      <button className="btn secondary" disabled={busy} onClick={signOut}>登出 TABLO.</button>
    </div>
    {message&&<p className="muted" role="status" style={{gridColumn:'1 / -1',fontSize:13}}>{message}</p>}
  </div>;
}
