import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

export const revalidate=0;
export async function generateMetadata({params}:{params:Promise<{id:string}>}) {
 const {id}=await params;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return {title:'會員｜TABLO.'};
 const db=createClient(url,key);
 const {data}=await db.from('profiles').select('username').eq('id',id).maybeSingle();
 return {title:data?.username? `${data.username} 的公開作品｜TABLO.`:'會員作品｜TABLO.'};
}
export default async function PublicMember({params}:{params:Promise<{id:string}>}) {
 const {id}=await params;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)notFound();
 const db=createClient(url,key);
 const [{data:profile},{data:songs}]=await Promise.all([
  db.from('profiles').select('id,username,avatar_url,created_at').eq('id',id).maybeSingle(),
  db.from('songs').select('id,title,artist,genre,difficulty,updated_at').eq('uploader_id',id).eq('status','published').order('updated_at',{ascending:false}).limit(100)
 ]);
 if(!profile)notFound();
 return <section>
  <span className="tag">MUSIC CONTRIBUTOR</span>
  <div className="panel" style={{display:'flex',gap:18,alignItems:'center',flexWrap:'wrap',marginTop:16}}>
   {profile.avatar_url?<img src={profile.avatar_url} alt="" width={88} height={88} style={{width:88,height:88,objectFit:'cover',borderRadius:'50%'}}/>:<div aria-hidden="true" className="serif" style={{width:88,height:88,borderRadius:'50%',display:'grid',placeItems:'center',background:'var(--surface)',fontSize:36}}>♪</div>}
   <div><h1 className="serif" style={{fontSize:36,margin:'0 0 5px'}}>{profile.username||'TABLO. 會員'}</h1><p className="muted" style={{fontSize:12,margin:0}}>公開作品 {songs?.length||0} 份 · 加入於 {new Date(profile.created_at).toLocaleDateString('zh-TW')}</p></div>
  </div>
  <h2 className="serif" style={{fontSize:26,marginTop:28}}>公開分享的吉他譜</h2>
  {songs?.length?<div className="gridcards" style={{marginTop:12}}>{songs.map(song=><Link className="panel" href={`/songs/${song.id}`} key={song.id}><span className="tag">{song.genre||'未分類'} · {song.difficulty||'難度未設定'}</span><h3 style={{margin:'12px 0 4px'}}>{song.title}</h3><p className="muted" style={{fontSize:12}}>{song.artist||'未知歌手'}</p></Link>)}</div>:<div className="panel muted">這位會員目前還沒有公開作品。</div>}
 </section>;
}
