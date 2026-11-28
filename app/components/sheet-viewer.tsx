'use client';

import { useState } from 'react';

type Props = { url?: string | null; fileType?: string | null; fileExtension?: string | null; textContent?: string | null; title: string; downloadName?: string };
export default function SheetViewer({url,fileType,fileExtension,textContent,title,downloadName}:Props) {
  const [zoom,setZoom]=useState(100);
  const type=(fileType||'').toLowerCase();
  const extension=(fileExtension||'').toLowerCase();
  const isImage=type==='image'||['png','jpg','jpeg','webp'].includes(type)||['png','jpg','jpeg','webp'].includes(extension);
  const isPdf=type==='pdf'||extension==='pdf';
  const downloadLabel=isPdf?'下載 PDF':isImage?'下載原始圖片':'下載文字譜';
  const change=(delta:number)=>setZoom(v=>Math.max(50,Math.min(200,v+delta)));
  function saveSheet(){
    if(url){const link=document.createElement('a');link.href=url+(url.includes('?')?'&':'?')+'download='+encodeURIComponent(downloadName||title);link.download=downloadName||title;link.click();return;}
    if(textContent){const blob=new Blob([textContent],{type:'text/plain;charset=utf-8'});const objectUrl=URL.createObjectURL(blob);const link=document.createElement('a');link.href=objectUrl;link.download=downloadName||title+'.txt';link.click();URL.revokeObjectURL(objectUrl);}
  }
  return <section className="panel" style={{marginTop:18}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}>
      <div><strong>樂譜閱讀器</strong><div className="muted" style={{fontSize:11}}>縮放 {zoom}% · {isPdf?'PDF 原檔':isImage?'圖片原檔':'文字譜'}</div></div>
      <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
        <button className="btn secondary" type="button" onClick={()=>change(-10)} aria-label="縮小">−</button>
        <button className="btn secondary" type="button" onClick={()=>setZoom(100)}>重設</button>
        <button className="btn secondary" type="button" onClick={()=>change(10)} aria-label="放大">＋</button>
        {(url||textContent)&&<button className="btn" type="button" onClick={saveSheet}>{downloadLabel}</button>}
      </div>
    </div>
    <div style={{marginTop:14,minHeight:240,maxHeight:'78vh',overflow:'auto',border:'1px solid var(--line)',borderRadius:10,background:'var(--surface-2)',padding:12}}>
      {isPdf&&url?<iframe title={title} src={url+'#toolbar=1&navpanes=0&view=FitH'} style={{width:zoom+'%',height:'72vh',minWidth:'100%',border:0,display:'block',transformOrigin:'top left'}}/>:
       isImage&&url?<div style={{overflow:'auto',textAlign:'center'}}><img src={url} alt={title} style={{width:zoom+'%',maxWidth:'none',height:'auto',margin:'0 auto'}}/></div>:
       textContent?<pre style={{whiteSpace:'pre-wrap',fontFamily:'ui-monospace,monospace',fontSize:zoom/100+'em',lineHeight:1.8,margin:0,color:'var(--ink)'}}>{textContent}</pre>:
       <div className="muted" style={{padding:28,textAlign:'center'}}>目前版本沒有可預覽的檔案。</div>}
    </div>
    {isImage&&<p className="muted" style={{fontSize:11,marginBottom:0}}>圖片保持投稿者上傳的原始格式，不會自動轉成 PDF。</p>}
  </section>;
}
