'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

export default function MemberTools({ userId, username, avatarUrl }: { userId: string; username: string; avatarUrl: string }) {
  const router = useRouter();
  const [name, setName] = useState(username);
  const [avatar, setAvatar] = useState(avatarUrl);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function saveProfile(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    const { error } = await supabaseBrowser().from('profiles').update({ username: name.trim(), avatar_url: avatar.trim() || null }).eq('id', userId);
    setBusy(false); setMessage(error ? `儲存失敗：${error.message}` : '個人資料已更新。');
    if (!error) router.refresh();
  }
  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (password.length < 6) { setMessage('新密碼至少需要 6 個字元。'); return; }
    setBusy(true); const { error } = await supabaseBrowser().auth.updateUser({ password }); setBusy(false);
    setMessage(error ? `密碼更新失敗：${error.message}` : '密碼已更新。'); if (!error) setPassword('');
  }
  async function signOut() {
    setBusy(true); const { error } = await supabaseBrowser().auth.signOut(); setBusy(false);
    if (error) setMessage(error.message); else window.location.assign('/');
  }
  return <div className="gridcards">
    <form className="panel" onSubmit={saveProfile}>
      <span className="tag">PROFILE</span><h2 style={{ fontSize: 19 }}>個人資料</h2>
      <label htmlFor="member-name">顯示名稱</label><input id="member-name" maxLength={40} value={name} onChange={e => setName(e.target.value)} required />
      <label htmlFor="member-avatar">頭像圖片網址（選填）</label><input id="member-avatar" type="url" value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="https://…" />
      <button className="btn" disabled={busy} style={{ marginTop: 14 }}>儲存資料</button>
    </form>
    <form className="panel" onSubmit={changePassword}>
      <span className="tag">SECURITY</span><h2 style={{ fontSize: 19 }}>帳號安全</h2>
      <label htmlFor="member-password">設定新密碼</label><input id="member-password" type="password" minLength={6} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="至少 6 個字元" />
      <button className="btn secondary" disabled={busy || !password} style={{ marginTop: 14 }}>更新密碼</button>
      <p className="muted" style={{ fontSize: 11, lineHeight: 1.7 }}>Google 登入會員也可以在這裡設定密碼，之後即可使用 Email 登入。</p>
    </form>
    <div className="panel">
      <span className="tag">SESSION</span><h2 style={{ fontSize: 19 }}>登入狀態</h2>
      <p className="muted" style={{ fontSize: 13 }}>登出後需要重新登入才能管理作品與收藏。</p>
      <button className="btn secondary" disabled={busy} onClick={signOut}>登出 TABLO.</button>
    </div>
    {message && <p className="muted" role="status" style={{ gridColumn: '1 / -1', fontSize: 13 }}>{message}</p>}
  </div>;
}
