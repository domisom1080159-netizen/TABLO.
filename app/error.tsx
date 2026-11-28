'use client';
import {useEffect,useRef} from 'react';
import {supabaseBrowser} from '@/lib/supabase';
export default function Error({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 const reported=useRef(false);
 useEffect(()=>{if(reported.current)return;reported.current=true;try{const db=supabaseBrowser();void db.auth.getUser().then(({data:{user}})=>{if(!user)return;return db.from('app_error_logs').insert({user_id:user.id,route:window.location.pathname.slice(0,500),message:(error.message||'Unknown client error').slice(0,2000),stack:(error.stack||error.digest||'').slice(0,12000),source:'client'});});}catch{/* Keep the original error UI available even if reporting fails. */}},[error]);
 return <main className="wrap" style={{paddingTop:80,paddingBottom:80}}><section className="panel" style={{maxWidth:620,margin:'auto'}}><span className="tag">TABLO. / ERROR</span><h1 className="serif" style={{fontSize:36}}>頁面暫時無法正常顯示</h1><p className="muted">系統會在你已登入時嘗試記錄這次錯誤。請稍後再試，或透過回饋與建議聯絡我們。</p>{error.digest&&<p className="muted" style={{fontSize:11}}>錯誤代碼：{error.digest}</p>}<button className="btn" type="button" onClick={()=>reset()}>重新載入</button></section></main>;
}