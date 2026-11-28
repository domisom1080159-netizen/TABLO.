import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

export const revalidate = 0;

const fallbackUpdate = {
  id: 'release-v1.9.0',
  version: 'v1.9.0',
  title: '五款主題與三端響應式介面',
  category: '新功能',
  published_at: '2026-11-28',
};

type Song = {
  id: string;
  title: string;
  artist: string | null;
  genre: string | null;
  difficulty: string | null;
};

async function getData(search: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { songs: [] as Song[], updates: [fallbackUpdate] };

  const db = createClient(url, key);
  let songQuery = db
    .from('songs')
    .select('id,title,artist,genre,difficulty')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(36);

  let songs: Song[] = [];
  if (search) {
    const [byTitle, byArtist] = await Promise.all([
      db.from('songs').select('id,title,artist,genre,difficulty').eq('status', 'published').ilike('title', `%${search}%`).order('created_at', { ascending: false }).limit(36),
      db.from('songs').select('id,title,artist,genre,difficulty').eq('status', 'published').ilike('artist', `%${search}%`).order('created_at', { ascending: false }).limit(36),
    ]);
    const unique = new Map<string, Song>();
    for (const song of [...(byTitle.data || []), ...(byArtist.data || [])]) unique.set(song.id, song as Song);
    songs = [...unique.values()].slice(0, 36);
  } else {
    const { data } = await songQuery;
    songs = (data || []) as Song[];
  }

  const { data: updates } = await db
    .from('announcements')
    .select('id,version,title,category,published_at')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(3);

  return { songs, updates: updates?.length ? updates : [fallbackUpdate] };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const search = (params.q || '').trim().slice(0, 60);
  const { songs, updates } = await getData(search);

  return (
    <div style={{ display: 'grid', gap: 38 }}>
      <section className="hero-panel" style={{ padding: 'clamp(30px, 6vw, 58px)', borderRadius: 18, position: 'relative', overflow: 'hidden' }}>
        <div style={{ fontSize: 11, letterSpacing: '.2em' }}>A PLACE FOR MUSIC LOVERS</div>
        <h1 className="serif" style={{ fontSize: 'clamp(42px, 7vw, 72px)', lineHeight: 1.02, margin: '18px 0' }}>Every song<br />has a story.</h1>
        <p style={{ maxWidth: 440, lineHeight: 1.9, marginBottom: 24 }}>收藏旋律，分享喜歡的歌。讓每一份吉他譜，都找到下一個演奏它的人。</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn" href="/upload">＋ 分享一份吉他譜</Link>
          <a className="btn secondary" href="#archive">探索樂譜 ↓</a>
        </div>
        <div className="serif" aria-hidden="true" style={{ position: 'absolute', right: 24, bottom: -48, fontSize: 'clamp(150px, 25vw, 280px)', lineHeight: 1, color: 'var(--hero-mark)', pointerEvents: 'none' }}>♪</div>
      </section>

      <section id="archive">
        <div className="muted" style={{ fontSize: 11, letterSpacing: '.18em' }}>THE ARCHIVE</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 className="serif" style={{ fontSize: 32, margin: '5px 0 4px' }}>吉他譜資料庫</h2>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>用歌名或歌手，找回你想彈的那首歌。</p>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>{search ? `「${search}」的搜尋結果` : '最新收錄'}</span>
        </div>
        <form action="/" method="get" style={{ display: 'flex', gap: 9, margin: '18px 0 20px' }}>
          <input aria-label="搜尋歌名或歌手" name="q" defaultValue={search} placeholder="搜尋歌名、歌手或樂團…" style={{ minWidth: 0, flex: 1 }} />
          <button className="btn" type="submit">搜尋</button>
          {search ? <Link className="btn secondary" href="/#archive">清除</Link> : null}
        </form>
        {songs.length ? (
          <>
            <div className="gridcards">
              {songs.map((song) => (
                <Link className="panel" href={`/songs/${song.id}`} key={song.id} style={{ transition: 'transform .18s ease, border-color .18s ease' }}>
                  <span className="tag">{song.genre || '未分類'}</span>
                  <h3 style={{ margin: '14px 0 5px' }}>{song.title}</h3>
                  <div className="muted" style={{ fontSize: 13 }}>{song.artist || '未知歌手'} · {song.difficulty || '難度未設定'}</div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 18 }}>查看樂譜 →</div>
                </Link>
              ))}
            </div>
            <p className="muted" style={{ fontSize: 12, marginTop: 14 }}>顯示最多 36 份最新符合的公開樂譜。</p>
          </>
        ) : (
          <div className="panel muted">{search ? '找不到符合的樂譜，試試其他歌名或歌手。' : '目前還沒有公開吉他譜。成為第一位分享者吧！'}</div>
        )}
      </section>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <div className="muted" style={{ fontSize: 11, letterSpacing: '.18em' }}>WHAT'S NEW</div>
            <h2 className="serif" style={{ fontSize: 30, margin: '5px 0 18px' }}>版本更新公告</h2>
          </div>
          <Link href="/updates" style={{ fontSize: 13, textDecoration: 'underline' }}>查看全部 →</Link>
        </div>
        {updates.length ? (
          <div className="gridcards">
            {updates.map((update: any) => (
              <Link className="panel" href="/updates" key={update.id}>
                <span className="tag">{update.version} · {update.category}</span>
                <h3>{update.title}</h3>
                <div className="muted" style={{ fontSize: 12 }}>{new Date(update.published_at).toLocaleDateString('zh-TW')}</div>
              </Link>
            ))}
          </div>
        ) : <div className="panel muted">網站更新公告將會顯示在這裡。</div>}
      </section>
    </div>
  );
}
