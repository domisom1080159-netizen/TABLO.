import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

export const dynamic='force-dynamic';

const privateHeaders={
  'Cache-Control':'private, no-store, max-age=0',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
};

export async function GET() {
  const db=await supabaseServer();
  const {data:{user},error:authError}=await db.auth.getUser();
  if(authError||!user)return NextResponse.json({error:'請先登入後再匯出資料。'},{status:401,headers:privateHeaders});

  const [profileResult,songsResult,favoritesResult,reportsResult,requestsResult]=await Promise.all([
    db.from('profiles').select('id,username,avatar_url,created_at,is_suspended').eq('id',user.id).maybeSingle(),
    db.from('songs').select('id,title,artist,genre,difficulty,tuning,capo,description,status,created_at,updated_at,current_version_id').eq('uploader_id',user.id).order('created_at',{ascending:false}),
    db.from('song_favorites').select('song_id,created_at').eq('user_id',user.id).order('created_at',{ascending:false}),
    db.from('reports').select('id,song_id,reason,details,status,created_at').eq('reporter_id',user.id).order('created_at',{ascending:false}),
    db.from('account_requests').select('id,request_type,message,status,admin_note,created_at,updated_at,handled_at').eq('user_id',user.id).order('created_at',{ascending:false}),
  ]);
  const errors=[profileResult.error,songsResult.error,favoritesResult.error,reportsResult.error,requestsResult.error].filter(Boolean);
  if(errors.length)return NextResponse.json({error:'目前無法完整匯出資料，請稍後再試或聯絡管理員。'},{status:500,headers:privateHeaders});

  const songs=songsResult.data||[];
  const songIds=songs.map(song=>song.id);
  let versions: {id:string;song_id:string;version_number:number;file_type:string;text_content:string|null;change_note:string|null;created_at:string}[]=[];
  if(songIds.length) {
    const versionResult=await db.from('song_versions').select('id,song_id,version_number,file_type,text_content,change_note,created_at').in('song_id',songIds).order('created_at',{ascending:false});
    if(versionResult.error)return NextResponse.json({error:'樂譜版本資料暫時無法匯出，請稍後再試。'},{status:500,headers:privateHeaders});
    versions=versionResult.data||[];
  }

  const payload={
    export_format:'TABLO account data export v1',
    exported_at:new Date().toISOString(),
    account:{id:user.id,email:user.email,created_at:user.created_at},
    profile:profileResult.data,
    songs,
    song_versions:versions,
    favorites:favoritesResult.data||[],
    reports:reportsResult.data||[],
    account_requests:requestsResult.data||[],
    note:'此 JSON 包含帳號與資料庫紀錄，不包含已上傳的 PDF／圖片二進位檔案。請在各作品頁自行下載原始檔。',
  };
  return new NextResponse(JSON.stringify(payload,null,2),{
    status:200,
    headers:{
      ...privateHeaders,
      'Content-Type':'application/json; charset=utf-8',
      'Content-Disposition':'attachment; filename="tablo-account-data-export.json"',
    },
  });
}
