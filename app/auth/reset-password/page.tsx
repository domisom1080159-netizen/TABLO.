'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase';

export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) { setMessage('密碼至少需要 8 個字元。'); return; }
    if (password !== confirm) { setMessage('兩次輸入的密碼不一致。'); return; }
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message);
    else { setMessage('密碼已更新，正在前往會員中心…'); setTimeout(() => router.replace('/my'), 800); }
  }
  return <div className="panel" style={{ maxWidth: 460, margin: '30px auto' }}>
    <span className="tag">ACCOUNT SECURITY</span><h1 className="serif" style={{ fontSize: 32 }}>重設密碼</h1>
    <form onSubmit={submit}><label htmlFor="new-password">新密碼</label><input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} /><label htmlFor="confirm-password">再次輸入新密碼</label><input id="confirm-password" type="password" minLength={6} autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /><button className="btn" disabled={busy} style={{ marginTop: 16 }}>{busy ? '儲存中…' : '更新密碼'}</button></form>
    {message && <p className="muted" role="status">{message}</p>}
  </div>;
}
