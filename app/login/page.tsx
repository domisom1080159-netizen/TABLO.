'use client';

import { FormEvent, useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';
import { isPasswordCompromised } from '@/lib/password-security';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error_description') || params.get('error') || params.get('error_code');
    if (error) setMessage(friendlyError(error));
  }, []);
  const [showPassword, setShowPassword] = useState(false);

  function getSafeNext() {
    const next = new URLSearchParams(window.location.search).get('next') || '/my';
    return next.startsWith('/') && !next.startsWith('//') ? next : '/my';
  }

  function friendlyError(error: string) {
    const value = error.toLowerCase();
    if (value.includes('invalid login credentials')) return 'Email 或密碼不正確。請確認輸入內容，或使用忘記密碼重新設定。';
    if (value.includes('email not confirmed')) return '這個 Email 尚未完成驗證，請先到信箱收取驗證信。';
    if (value.includes('user already registered')) return '這個 Email 已經註冊，請切換到登入。';
    if (value.includes('password should be')) return '密碼長度不足，請使用至少 8 個字元的密碼。';
    if (value.includes('provider is not enabled')) return 'Google 登入尚未在 Supabase 啟用，請先完成 Google Provider 設定。';
    if (value.includes('access_denied')) return '你取消了 Google 登入，沒有變更帳號狀態。';
    if (value.includes('redirect_uri_mismatch')) return 'Google OAuth 回呼網址不相符，請檢查 Google Cloud 的授權重新導向 URI。';
    if (value.includes('oauth_exchange_failed')) return 'Google 登入授權成功，但網站無法交換登入工作階段；請重新登入並檢查 Supabase callback 設定。';
    if (value.includes('oauth_callback_missing_code')) return 'Google 沒有回傳授權碼，請重新開始登入。';
    if (value.includes('redirect')) return '登入回呼網址未被 Supabase 允許，請檢查 Authentication → URL Configuration。';
    return error;
  }

  async function emailAuth(event: FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password) { setMessage('請填寫 Email 和密碼。'); return; }
    setBusy(true); setMessage('');
    try {
      if (mode === 'signup') {
        setMessage('正在檢查密碼是否曾出現在已知資料外洩事件…');
        const compromised = await isPasswordCompromised(password);
        if (compromised) {
          setMessage('這組密碼曾出現在已知資料外洩事件中，請改用從未在其他網站使用過的新密碼。');
          return;
        }
      }
      const db = supabaseBrowser();
      const result = mode === 'signup'
        ? await db.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(getSafeNext())}` } })
        : await db.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === 'signup') {
        setMessage(result.data.session ? '註冊成功，正在進入會員中心…' : '驗證信已寄出！請先開啟信箱完成驗證，再回來登入。');
        if (result.data.session) { window.location.assign(getSafeNext()); }
      } else if (result.data.session) {
        window.location.assign(getSafeNext());
      } else {
        setMessage('登入尚未建立工作階段，請重新嘗試。');
      }
    } catch (error) {
      setMessage(friendlyError(error instanceof Error ? error.message : '登入失敗，請稍後再試。'));
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setMessage('');
    try {
      const { error } = await supabaseBrowser().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(getSafeNext())}` },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(friendlyError(error instanceof Error ? error.message : 'Google 登入無法啟動。'));
      setBusy(false);
    }
  }

  async function forgotPassword() {
    if (!email.trim()) { setMessage('請先填入 Email，再點選忘記密碼。'); return; }
    setBusy(true); setMessage('');
    try {
      const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${location.origin}/auth/reset-password`,
      });
      if (error) throw error;
      setMessage('如果這個 Email 已註冊，系統會寄出密碼重設信，請檢查收件匣與垃圾郵件。');
    } catch (error) {
      setMessage(friendlyError(error instanceof Error ? error.message : '目前無法寄送重設信，請稍後再試。'));
    } finally {
      setBusy(false);
    }
  }

  return <div className="panel" style={{ maxWidth: 480, margin: '30px auto' }}>
    <span className="tag">MEMBER ACCESS</span>
    <h1 className="serif" style={{ fontSize: 34 }}>{mode === 'login' ? '登入 TABLO.' : '加入 TABLO.'}</h1>
    <p className="muted" style={{ fontSize: 13 }}>登入後即可收藏喜歡的樂譜、分享作品並管理你的帳號。</p>
    <button className="btn secondary" style={{ width: '100%', marginTop: 14 }} onClick={google} disabled={busy}>使用 Google 繼續</button>
    <div className="muted" style={{ textAlign: 'center', margin: 16, fontSize: 12 }}>或使用電子郵件</div>
    <form onSubmit={emailAuth}>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
      <label htmlFor="password">密碼</label>
      <div style={{ position: 'relative' }}>
        <input id="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'signup' ? 8 : 6} value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 76 }} />
        <button type="button" className="muted" onClick={() => setShowPassword(v => !v)} style={{ position: 'absolute', right: 10, top: 8, border: 0, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>{showPassword ? '隱藏' : '顯示'}</button>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <button className="btn" type="submit" disabled={busy}>{busy ? '處理中…' : mode === 'login' ? '登入' : '註冊'}</button>
        <button className="btn secondary" type="button" disabled={busy} onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }}>{mode === 'login' ? '建立帳號' : '已有帳號？登入'}</button>
      </div>
    </form>
    {mode === 'login' && <button type="button" onClick={forgotPassword} disabled={busy} className="muted" style={{ border: 0, background: 'transparent', padding: '14px 0 0', cursor: 'pointer', fontSize: 12 }}>忘記密碼？寄送重設信</button>}
    {message && <p role="status" aria-live="polite" style={{ fontSize: 12, lineHeight: 1.7, marginTop: 14, color: 'var(--green)' }}>{message}</p>}
  </div>;
}
