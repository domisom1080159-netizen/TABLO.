'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import FavoriteToggleButton from '@/components/favorite-toggle-button';
import { supabaseBrowser } from '@/lib/supabase';

type Song = { id:string; title:string; artist:string|null; genre:string|null; difficulty:string|null; source_type:string|null };
export default function FavoritesList() {
  const [songs,setSongs] = useState<Song[]>([]);
  const [loading,setLoading] = useState(true);
  const [signedIn,setSignedIn] = useState<boolean|null>(null);
  const [error,setError] = useState('');

  useEffect(() => {
    let active = true;
    const db = supabaseBrowser();
    async function load() {
      setLoading(true); setError('');
      const { data: { user } } = await db.auth.getUser();
      if (!active) return;
      setSignedIn(Boolean(user));
      if (!user) { setSongs([]); setLoading(false); return; }
      const { data, error } = await db.from('song_favorites')
        .select('created_at, song:songs!inner(id,title,artist,genre,difficulty,source_type,status)')
        .eq('user_id', user.id).eq('song.status','published')
        .order('created_at',{ascending:false});
      if (!active) return;
      if (error) setError('目前無法載入收藏，請稍後再試。');
      else setSongs((data||[]).map((row:any)=>row.song).filter((song:any)=>song?.id));
      setLoading(false);
    }
    void load();
    const { data: { subscription } } = db.auth.onAuthStateChange(() => { void load(); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  if (loading) return <div className="panel muted">正在整理你的收藏…</div>;
  if (!signedIn) return <div className="panel favorites-empty"><h2 className="serif">登入後收藏喜歡的樂譜</h2><p className="muted">每個帳號都有自己的收藏清單，不會和其他會員混在一起。</p><Link className="btn" href="/login">登入／註冊</Link></div>;
  if (error) return <div className="panel muted" role="alert">{error}</div>;
  if (!songs.length) return <div className="panel favorites-empty"><div style={{fontSize:34}}>♡</div><h2 className="serif">收藏清單還是空的</h2><p className="muted">在樂譜卡片或作品頁按下「收藏」，喜歡的歌就會出現在這裡。</p><Link className="btn" href="/#archive">探索樂譜</Link></div>;

  return <div className="gridcards">{songs.map(song=><div className="archive-card-wrap" key={song.id}>
    <Link className="panel archive-card" href={`/songs/${song.id}`}>
      <div className="archive-cover" data-genre={song.genre||'其他'} aria-hidden="true">
        <div className="archive-cover-top"><span>TABLO. / ARCHIVE</span><span>♪</span></div>
        <div className="archive-cover-center"><span className="archive-cover-kicker">{song.genre||'OPEN ARCHIVE'}</span><span className="archive-cover-glyph">{(song.title||'♪').trim().slice(0,1)}</span></div>
        <div className="archive-cover-bottom"><span>{song.title}</span><span>♫</span></div>
      </div>
      <div className="archive-card-meta">
        <div className="archive-card-tags"><span className="tag">{song.genre||'未分類'}</span><span className="tag">{song.difficulty||'難度未設定'}</span>{song.source_type==='external'&&<span className="tag">外部來源</span>}</div>
        <h3>{song.title}</h3><div className="muted archive-card-artist">{song.artist||'未知歌手'}</div>
        <div className="archive-card-action"><span>已加入你的收藏</span><span>查看樂譜 ↗</span></div>
      </div>
    </Link>
    <div className="archive-card-favorite"><FavoriteToggleButton songId={song.id} onChange={(saved)=>{if(!saved)setSongs(current=>current.filter(item=>item.id!==song.id));}}/></div>
  </div>)}</div>;
}
