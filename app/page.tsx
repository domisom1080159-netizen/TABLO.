import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import HomeChat from '../components/home-chat';
import FavoriteToggleButton from '../components/favorite-toggle-button';

export const revalidate = 0;
const PAGE_SIZE = 24;
type Song = { id:string; title:string; artist:string|null; genre:string|null; difficulty:string|null; created_at:string; source_type?:string };
function pageHref(params:Record<string,string>, page:number) {
  const next = new URLSearchParams(params); next.set('page',String(page)); return '/?'+next.toString()+'#archive';
}
async function getData(params:{q:string;genre:string;difficulty:string;sort:string;page:number}) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key)return {songs:[] as Song[],updates:[] as any[],count:0};
  const db=createClient(url,key);
  let query=db.from('songs').select('id,title,artist,genre,difficulty,created_at,source_type',{count:'exact'}).eq('status','published');
  if(params.q) {
    const safe=params.q.replace(/[,%()\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
    if(safe) query=query.or(`title.ilike.%${safe}%,artist.ilike.%${safe}%`);
  }
  if(params.genre)query=query.eq('genre',params.genre);
  if(params.difficulty)query=query.eq('difficulty',params.difficulty);
  if(params.sort==='oldest')query=query.order('created_at',{ascending:true});
  else if(params.sort==='title')query=query.order('title',{ascending:true});
  else query=query.order('created_at',{ascending:false});
  const from=(params.page-1)*PAGE_SIZE;
  const [{data:songs,count},{data:updates}]=await Promise.all([
    query.range(from,from+PAGE_SIZE-1),
    db.from('announcements').select('id,version,title,category,published_at').eq('is_published',true)
  ]);
  const versionParts=(value:string)=>{const m=(value||'').match(/^v?(\d+)\.(\d+)\.(\d+)(?:-test\.(\d+))?$/i);return m?[Number(m[1]),Number(m[2]),Number(m[3]),m[4]?Number(m[4]):0]:[0,0,0,0];};
  const sortedUpdates=(updates||[]).sort((a:any,b:any)=>{const av=versionParts(a.version),bv=versionParts(b.version);for(let i=0;i<4;i++){if(av[i]!==bv[i])return bv[i]-av[i];}return 0;}).slice(0,3);
  return {songs:(songs||[]) as Song[],updates:sortedUpdates,count:count||0};
}
export default async function Home({searchParams}:{searchParams:Promise<{q?:string;genre?:string;difficulty?:string;sort?:string;page?:string}>}) {
  const raw=await searchParams;
  const params={q:(raw.q||'').trim().slice(0,60),genre:raw.genre||'',difficulty:raw.difficulty||'',sort:['oldest','title'].includes(raw.sort||'')?raw.sort!:'latest',page:Math.max(1,Math.min(1000,Number(raw.page)||1))};
  const {songs,updates,count}=await getData(params);
  const pages=Math.max(1,Math.ceil(count/PAGE_SIZE));
  const filters={q:params.q,genre:params.genre,difficulty:params.difficulty,sort:params.sort};
  return <div style={{display:'grid',gap:38}}>
    <section className="hero-panel" style={{padding:'clamp(30px,6vw,58px)',borderRadius:18,position:'relative',overflow:'hidden'}}>
      <div style={{fontSize:11,letterSpacing:'.2em'}}>A PLACE FOR MUSIC LOVERS</div>
      <h1 className="serif" style={{fontSize:'clamp(42px,7vw,72px)',lineHeight:1.02,margin:'18px 0'}}>Every song<br/>has a story.</h1>
      <p style={{maxWidth:440,lineHeight:1.9,marginBottom:24}}>收藏旋律，分享喜歡的歌。讓每一份吉他譜，都找到下一個演奏它的人。</p>
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><Link className="btn" href="/upload">＋ 分享一份吉他譜</Link><a className="btn secondary" href="#archive">探索樂譜 ↓</a></div>
      <div className="serif" aria-hidden="true" style={{position:'absolute',right:24,bottom:-48,fontSize:'clamp(150px,25vw,280px)',lineHeight:1,color:'var(--hero-mark)',pointerEvents:'none'}}>♪</div>
    </section>
    <section id="archive">
      <div className="muted" style={{fontSize:11,letterSpacing:'.18em'}}>THE ARCHIVE</div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:16,flexWrap:'wrap'}}><div><h2 className="serif" style={{fontSize:32,margin:'5px 0 4px'}}>吉他譜資料庫</h2><p className="muted" style={{margin:0,fontSize:13}}>用歌名、歌手、曲風與難度，找回你想彈的那首歌。</p></div><span className="muted" style={{fontSize:12}}>共 {count} 份公開樂譜</span></div>
      <form action="/" method="get" className="panel" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:10,margin:'18px 0 20px'}}>
        <div style={{gridColumn:'1 / -1'}}><label htmlFor="song-search">歌名或歌手</label><input id="song-search" name="q" defaultValue={params.q} placeholder="搜尋歌名、歌手或樂團…"/></div>
        <div><label htmlFor="genre-filter">曲風</label><select id="genre-filter" name="genre" defaultValue={params.genre}><option value="">全部曲風</option>{['流行','日韓','英文','搖滾','其他'].map(x=><option key={x}>{x}</option>)}</select></div>
        <div><label htmlFor="difficulty-filter">難度</label><select id="difficulty-filter" name="difficulty" defaultValue={params.difficulty}><option value="">全部難度</option>{['初級','中級','進階'].map(x=><option key={x}>{x}</option>)}</select></div>
        <div><label htmlFor="sort-filter">排序方式</label><select id="sort-filter" name="sort" defaultValue={params.sort}><option value="latest">最新收錄</option><option value="oldest">最早收錄</option><option value="title">歌名 A–Z</option></select></div>
        <div style={{gridColumn:'1 / -1',display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}><button className="btn" type="submit" style={{flex:'1 1 180px',minWidth:0,minHeight:44,whiteSpace:'nowrap',padding:'11px 18px'}}>搜尋／篩選</button><Link className="btn secondary" href="/#archive" style={{flex:'0 0 auto',minWidth:88,minHeight:44,whiteSpace:'nowrap',padding:'11px 18px',textAlign:'center'}}>清除</Link></div>
      </form>
      {songs.length?<><div className="gridcards">{songs.map(song=><div className="archive-card-wrap" key={song.id}>
        <Link className="panel archive-card" href={`/songs/${song.id}`} aria-label={`查看 ${song.title}，${song.artist||'未知歌手'} 的吉他譜`}>
          <div className="archive-cover" data-genre={song.genre||'其他'} aria-hidden="true">
            <div className="archive-cover-top"><span>TABLO. / ARCHIVE</span><span>♪</span></div>
            <div className="archive-cover-center"><span className="archive-cover-kicker">{song.genre||'OPEN ARCHIVE'}</span><span className="archive-cover-glyph">{(song.title||'♪').trim().slice(0,1)}</span></div>
            <div className="archive-cover-bottom"><span>{song.title}</span><span>♫</span></div>
          </div>
          <div className="archive-card-meta">
            <div className="archive-card-tags"><span className="tag">{song.genre||'未分類'}</span><span className="tag">{song.difficulty||'難度未設定'}</span>{song.source_type==='external'&&<span className="tag">外部來源</span>}</div>
            <h3>{song.title}</h3>
            <div className="muted archive-card-artist">{song.artist||'未知歌手'}</div>
            <div className="archive-card-action"><span>吉他譜收藏</span><span>查看樂譜 ↗</span></div>
          </div>
        </Link>
        <div className="archive-card-favorite"><FavoriteToggleButton songId={song.id} /></div>
      </div>)}</div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginTop:18}}><span className="muted" style={{fontSize:12}}>第 {params.page} / {pages} 頁 · 每頁 {PAGE_SIZE} 份</span><div style={{display:'flex',gap:8}}>{params.page>1&&<Link className="btn secondary" href={pageHref(filters,params.page-1)}>上一頁</Link>}{params.page<pages&&<Link className="btn" href={pageHref(filters,params.page+1)}>下一頁</Link>}</div></div></>:<div className="panel muted">{params.q||params.genre||params.difficulty?'找不到符合條件的樂譜，試試調整搜尋或篩選條件。':'目前還沒有公開吉他譜。成為第一位分享者吧！'}</div>}
    </section>
    <HomeChat />
    <section><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}><div><div className="muted" style={{fontSize:11,letterSpacing:'.18em'}}>WHAT'S NEW</div><h2 className="serif" style={{fontSize:30,margin:'5px 0 18px'}}>版本更新公告</h2></div><Link href="/updates" style={{fontSize:13,textDecoration:'underline'}}>查看全部 →</Link></div>
      {updates.length?<div className="gridcards">{updates.map((u:any)=><Link className="panel" href="/updates" key={u.id}><span className="tag">{u.version} · {u.category}</span><h3>{u.title}</h3><div className="muted" style={{fontSize:12}}>{new Date(u.published_at).toLocaleDateString('zh-TW')}</div></Link>)}</div>:<div className="panel muted">網站更新公告將會顯示在這裡。</div>}
    </section>
  </div>;
}
