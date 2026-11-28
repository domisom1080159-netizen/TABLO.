'use client';

import { useEffect } from 'react';
export default function ErrorPage({error,reset}:{error:Error & {digest?:string};reset:()=>void}) {
  useEffect(()=>{console.error('TABLO application error:',error);},[error]);
  return <section className="panel" style={{maxWidth:620,margin:'40px auto',textAlign:'center'}}>
    <span className="tag">SOMETHING WENT WRONG</span>
    <h1 className="serif" style={{fontSize:34}}>頁面暫時無法載入</h1>
    <p className="muted">可能是網路連線或服務暫時異常。你的資料不會因為重新整理而自動刪除。</p>
    {error.digest&&<p className="muted" style={{fontSize:11}}>錯誤編號：{error.digest}</p>}
    <div style={{display:'flex',justifyContent:'center',gap:10,flexWrap:'wrap'}}><button className="btn" onClick={()=>reset()}>再試一次</button><a className="btn secondary" href="/">回首頁</a></div>
  </section>;
}
