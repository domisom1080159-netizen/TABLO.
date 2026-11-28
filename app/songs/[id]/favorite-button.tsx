'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase';

export default function FavoriteButton({ songId }: { songId: string }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    const db = supabaseBrowser();
    db.auth.getUser().then(async ({ data }) => {
      if (!active || !data.user) return;
      setUserId(data.user.id);
      const { data: row } = await db.from('song_favorites').select('song_id').eq('user_id', data.user.id).eq('song_id', songId).maybeSingle();
      if (active) setSaved(Boolean(row));
    });
    return () => { active = false; };
  }, [songId]);
  async function toggle() {
    if (!userId) { setMessage('登入後即可收藏這份樂譜。'); return; }
    setBusy(true); setMessage('');
    const db = supabaseBrowser();
    const result = saved
      ? await db.from('song_favorites').delete().eq('user_id', userId).eq('song_id', songId)
      : await db.from('song_favorites').insert({ user_id: userId, song_id: songId });
    setBusy(false);
    if (result.error) setMessage('收藏更新失敗，請稍後再試。');
    else setSaved(!saved);
  }
  return <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
    <button type="button" className="btn secondary" onClick={toggle} disabled={busy}>{busy ? '處理中…' : saved ? '♥ 已收藏' : '♡ 收藏樂譜'}</button>
    {!userId && <Link className="muted" href="/login" style={{ fontSize: 12 }}>登入</Link>}
    {message && <span className="muted" role="status" style={{ fontSize: 12 }}>{message}</span>}
  </div>;
}
