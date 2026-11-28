import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase-server';
import MemberTools from './member-tools';
import AccountRequests from './account-requests';

export const dynamic = 'force-dynamic';

export default async function MyWorks() {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/login');
  const [{ data: profile }, { data: role }, { data: songs }, { data: favorites }, { data: reports }, { data: accountRequests }] = await Promise.all([
    db.from('profiles').select('username,avatar_url,created_at,is_suspended').eq('id', user.id).maybeSingle(),
    db.from('user_roles').select('role').eq('user_id', user.id).maybeSingle(),
    db.from('songs').select('id,title,artist,genre,difficulty,status,updated_at').eq('uploader_id', user.id).order('updated_at', { ascending: false }),
    db.from('song_favorites').select('created_at,songs(id,title,artist,genre,status)').eq('user_id', user.id).order('created_at', { ascending: false }),
    db.from('reports').select('id,reason,status,created_at,songs(title)').eq('reporter_id', user.id).order('created_at', { ascending: false }).limit(10),
    db.from('account_requests').select('id,request_type,status,message,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(10),
  ]);
  const published = (songs || []).filter(song => song.status === 'published').length;
  const hidden = (songs || []).filter(song => song.status !== 'published').length;
  const favoriteItems = (favorites || []).map((item: any) => ({ ...item, song: Array.isArray(item.songs) ? item.songs[0] : item.songs })).filter((item: any) => item.song?.status === 'published');

  return <section>
    <span className="tag">MEMBER SPACE</span>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
      <div><h1 className="serif" style={{ fontSize: 40, marginBottom: 4 }}>會員中心</h1><p className="muted">嗨，{profile?.username || user.email?.split('@')[0] || '音樂人'}。你的 TABLO. 空間都在這裡。</p></div>
      {role?.role === 'admin' && <Link className="btn secondary" href="/admin">管理員後台</Link>}
    </div>
    {profile?.is_suspended && <div className="panel" style={{ marginTop: 16, borderColor: 'var(--green)' }}>目前帳號的投稿功能暫停中；你仍可瀏覽作品、管理個人資料與收藏。</div>}
    <div className="gridcards" style={{ margin: '20px 0' }}>
      {[['公開作品', published], ['隱藏作品', hidden], ['收藏樂譜', favoriteItems.length], ['檢舉紀錄', reports?.length || 0]].map(([label, value]) => <div className="panel" key={label}><p className="muted" style={{ fontSize: 12 }}>{label}</p><div className="serif" style={{ fontSize: 34 }}>{value}</div></div>)}
    </div>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
      <Link className="btn" href="/upload">＋ 上傳新吉他譜</Link><Link className="btn secondary" href="/">探索樂譜</Link><Link className="btn secondary" href="/updates">最新公告</Link>
    </div>
    <h2 className="serif" style={{ fontSize: 26 }}>我的作品</h2>
    <div className="gridcards" style={{ marginTop: 12 }}>
      {(songs || []).map(song => <article className="panel" key={song.id}>
        <span className="tag">{song.status === 'published' ? '公開中' : '已隱藏'}</span><h3 style={{ fontSize: 18, margin: '12px 0 4px' }}>{song.title}</h3>
        <p className="muted" style={{ fontSize: 12 }}>{song.artist || '未知歌手'} · {song.genre || '未分類'} · {song.difficulty || '難度未設定'}</p>
        <p className="muted" style={{ fontSize: 11 }}>更新於 {new Date(song.updated_at).toLocaleDateString('zh-TW')}</p>
        <div style={{ display: 'flex', gap: 14, marginTop: 14, fontSize: 13 }}><Link href={`/songs/${song.id}`}>查看</Link><Link href={`/songs/${song.id}/edit`}>編輯 / 更新</Link></div>
      </article>)}
      {!songs?.length && <div className="panel muted">你還沒有上傳作品，去分享第一份吉他譜吧。</div>}
    </div>
    <h2 className="serif" style={{ fontSize: 26, marginTop: 32 }}>我的收藏</h2>
    <div className="gridcards" style={{ marginTop: 12 }}>
      {favoriteItems.map((item: any) => <article className="panel" key={item.song.id}><span className="tag">收藏中</span><h3 style={{ fontSize: 17, margin: '10px 0 4px' }}>{item.song.title}</h3><p className="muted" style={{ fontSize: 12 }}>{item.song.artist || '未知歌手'} · {item.song.genre || '未分類'}</p><Link href={`/songs/${item.song.id}`} style={{ fontSize: 13 }}>開啟樂譜 →</Link></article>)}
      {!favoriteItems.length && <div className="panel muted">還沒有收藏。到樂譜頁面按下收藏，就會出現在這裡。</div>}
    </div>
    <h2 className="serif" style={{ fontSize: 26, marginTop: 32 }}>最近的檢舉紀錄</h2>
    <div className="panel" style={{ marginTop: 12 }}>
      {(reports || []).map((report: any) => <div key={report.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><strong style={{ fontSize: 13 }}>{Array.isArray(report.songs) ? report.songs[0]?.title : report.songs?.title || '已移除的作品'}</strong><p className="muted" style={{ fontSize: 11 }}>{report.reason} · {new Date(report.created_at).toLocaleDateString('zh-TW')}</p></div><span className="tag">{report.status === 'pending' ? '處理中' : report.status === 'resolved' ? '已解決' : '已檢視'}</span></div>)}
      {!reports?.length && <p className="muted" style={{ fontSize: 13 }}>目前沒有檢舉紀錄。</p>}
    </div>
    <h2 className="serif" style={{ fontSize: 26, marginTop: 32 }}>資料權利</h2>
    <AccountRequests userId={user.id} initial={(accountRequests||[]) as any}/>
    <h2 className="serif" style={{ fontSize: 26, marginTop: 32 }}>個人設定</h2>
    <div style={{ marginTop: 12 }}><MemberTools userId={user.id} username={profile?.username || ''} avatarUrl={profile?.avatar_url || ''} /></div>
    <p className="muted" style={{ fontSize: 11, marginTop: 20 }}>登入帳號：{user.email} · 加入時間：{new Date(profile?.created_at || user.created_at).toLocaleDateString('zh-TW')}</p>
  </section>;
}
