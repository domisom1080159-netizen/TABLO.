'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase';

export default function FavoriteToggleButton({ songId, onChange }: { songId: string; onChange?: (saved: boolean) => void }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    const db = supabaseBrowser();
    async function load() {
      const { data: { user } } = await db.auth.getUser();
      if (!active) return;
      setUserId(user?.id ?? null);
      if (user) {
        const { data, error } = await db.from('song_favorites').select('song_id')
          .eq('song_id', songId).maybeSingle();
        if (active && !error) setSaved(Boolean(data));
      } else if (active) setSaved(false);
      if (active) setReady(true);
    }
    void load();
    const { data: { subscription } } = db.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUserId(session?.user.id ?? null);
      setSaved(false);
      setReady(false);
      void load();
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [songId]);

  async function toggle() {
    if (!userId) {
      setMessage('登入後即可收藏，收藏清單會跟著你的帳號保存。');
      return;
    }
    setBusy(true); setMessage('');
    const db = supabaseBrowser();
    const result = saved
      ? await db.from('song_favorites').delete().eq('song_id', songId)
      : await db.from('song_favorites').insert({ user_id: userId, song_id: songId });
    setBusy(false);
    if (result.error) setMessage('更新失敗，請稍後再試。');
    else { setSaved(!saved); onChange?.(!saved); }
  }

  return <div className="favorite-control">
    <button type="button" className="favorite-toggle" aria-pressed={saved}
      aria-label={saved ? '取消收藏' : '收藏樂譜'} disabled={!ready || busy} onClick={toggle}>
      <span className="favorite-toggle-icon" aria-hidden="true">{saved ? '♥' : '♡'}</span>
      <span>{!ready || busy ? '處理中' : saved ? '已收藏' : '收藏'}</span>
    </button>
    {!userId && message && <span className="favorite-hint" role="status">{message} <Link href="/login">登入</Link></span>}
    {userId && message && <span className="favorite-hint" role="status">{message}</span>}
  </div>;
}
