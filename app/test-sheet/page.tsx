import {redirect,notFound} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase-server';
import SheetViewer from '../components/sheet-viewer';
export const dynamic='force-dynamic';
const sample = "TABLO. 測試樂譜｜練習曲：晨光\n調弦：Standard (E A D G B E)　Capo：0　難度：初級\n\n[Intro / Verse]\ne|-------0-----------0-------|\nB|-----1---1-------1---1-----|\nG|---0-------0---0-------0---|\nD|---------------------------|\nA|-3-----------2-------------|\nE|---------------------------|\n\n[Chorus]\ne|-------0-----------3-------|\nB|-----1---1-------0---0-----|\nG|---0-------0---0-------0---|\nD|---------------------------|\nA|-3-----------2-------------|\nE|---------------------------|\n\n練習提示：\n1. 先放慢速度，確保每根弦清楚發聲。\n2. 右手可使用 P-I-M-A 指法。\n3. 熟悉後再逐漸提高速度。\n\n這是一份 TABLO. 原創測試譜，用來測試閱讀器、縮放與另存功能。\n";
export default async function TestSheet(){
 const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/login');
 const {data:role}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();if(role?.role!=='admin')notFound();
 return <section><span className="tag">ADMIN / TEST LAB</span><h1 className="serif" style={{fontSize:40}}>測試樂譜實驗室</h1><p className="muted">僅供管理員驗證樂譜閱讀器、縮放與原檔下載。</p><div className="panel" style={{marginTop:16}}><h2 style={{margin:'0 0 6px'}}>晨光｜TAB 入門練習</h2><p className="muted" style={{fontSize:12,margin:0}}>TABLO. 原創測試資料 · 初級 · 標準調弦</p></div><SheetViewer title="晨光 - TABLO 測試樂譜" fileType="txt" textContent={sample} downloadName="TABLO-晨光-測試樂譜.txt"/></section>;
}