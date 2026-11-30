'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';
import { studioDemoProjects } from './demo-data';

type Note = { pitch: string|null; octave: number|null; duration: string; beat: number|null; string: number|null; fret: number|null; confidence: number; uncertain: boolean };
type LyricSegment = { chord: string|null; text: string; beat?: number|null; confidence?: number; uncertain?: boolean };\ntype Measure = { number: number; chord: string|null; lyric_line?: string|null; lyric_segments?: LyricSegment[]; notes: Note[] };
type Section = { name: string; kind?: string; repeat?: string|number|null; measures: Measure[] };
type Analysis = { title: string; artist?: string; key?: string|null; timeSignature?: string|null; tempo?: number|null; capo?: number|null; tuning?: string|null; sourceType?: string; strummingPatterns?: string[]; chordDiagrams?: {chord:string;source_text?:string;confidence?:number}[]; reference_sources?: {title:string;url:string;domain:string}[]; reference_comparisons?: {source_title:string;source_url:string;differences?:{location:string;uploaded_score:string;reference_version:string;confidence:number}[];notes?:string}[]; tab_supplement?: {status:string;review_required:boolean}; sections: Section[]; lyrics?: string; observations?: string[]; uncertainties?: {page:number|null;location:string;reason:string}[] };
type Project = { id:string; title:string; status:string; analysis:Analysis; output_formats:string[]; created_at?:string };
const formats = [{id:'chords',label:'和弦譜'},{id:'tab',label:'吉他六線 TAB'},{id:'staff',label:'五線譜 MusicXML'},{id:'combined',label:'五線譜＋六線 TAB'}];

function download(name:string, content:string, type:string) {
  const blob=new Blob([content],{type});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  URL.revokeObjectURL(url);
}
function safeName(value:string){return (value||'tablo-score').replace(/[\\/:*?"<>|]/g,'_').slice(0,80);}
function chordText(a:Analysis){
  return [a.title,a.artist||'',`調性：${a.key||'未辨識'}　拍號：${a.timeSignature||'未辨識'}　速度：${a.tempo? a.tempo+' BPM':'未辨識'}　Capo：${a.capo??'未辨識'}`,'',
    ...a.sections.flatMap(s=>[s.name,...s.measures.map(m=>{
      const parts=m.lyric_segments?.length?m.lyric_segments:[{chord:m.chord,text:m.lyric_line||''}];
      return [parts.map(x=>x.chord||'').join('     '),parts.map(x=>x.text||'').join('     ')].filter(Boolean).join('\n');
    }),''])].join('\n');
}
function tabText(a:Analysis){
  const lines=['e|','B|','G|','D|','A|','E|'];
  const measures=a.sections.flatMap(s=>s.measures);
  for(const m of measures){
    const cells=Array.from({length:6},()=>Array(8).fill('--'));
    for(const n of m.notes||[]){
      if(n.string&&n.fret!==null){const row=n.string-1;const col=Math.max(0,Math.min(7,Math.round((n.beat||1)-1)));cells[row][col]=String(n.fret).padStart(2,'0');}
    }
    for(let r=0;r<6;r++)lines[r]+=cells[r].join('')+'|';
  }
  return [a.title,'TAB 方向：1 弦為高音 E、6 弦為低音 E','',...a.sections.map(s=>s.name),...lines].join('\n');
}
const durationUnits:Record<string,number>={whole:16,half:8,quarter:4,eighth:2,sixteenth:1};
const durationTypes:Record<string,string>={whole:'whole',half:'half',quarter:'quarter',eighth:'eighth',sixteenth:'16th'};
function musicXml(a:Analysis, mode:'staff'|'tab'|'combined'){
  const steps=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const pitch=(p:string|null)=>{const found=steps.indexOf(p||'C');const safe=found<0?0:found;const step=steps[safe].replace(/[#b]/g,'');const alter=steps[safe].includes('#')?'<alter>1</alter>':steps[safe].includes('b')?'<alter>-1</alter>':'';return {step,alter};};
  const parts=mode==='tab'?['TAB']:mode==='staff'?['Standard']:['Standard','TAB'];
  const makePart=(id:string,kind:string)=>'<part id="'+id+'">'+a.sections.flatMap((section)=>section.measures.map((m,i)=>{
    const notes=(m.notes||[]).filter(n=>kind==='TAB'?(n.string!==null&&n.fret!==null):(n.pitch!==null&&n.octave!==null));
    const contents=notes.map(n=>{
      const d=durationUnits[n.duration]||4;
      const technical=kind==='TAB'&&n.string!==null&&n.fret!==null?'<notations><technical><string>'+n.string+'</string><fret>'+n.fret+'</fret></technical></notations>':'';
      if(kind==='TAB')return '<note><unpitched><display-step>E</display-step><display-octave>4</display-octave></unpitched><duration>'+d+'</duration><voice>1</voice><type>'+(durationTypes[n.duration]||'quarter')+'</type>'+technical+'</note>';
      const p=pitch(n.pitch);return '<note><pitch><step>'+p.step+'</step>'+p.alter+'<octave>'+n.octave+'</octave></pitch><duration>'+d+'</duration><voice>1</voice><type>'+(durationTypes[n.duration]||'quarter')+'</type>'+(n.dotted?'<dot/>':'')+(n.tie?'<tie type=\"start\"/>':'')+'</note>';
    }).join('');
    return '<measure number="'+(m.number||i+1)+'">'+(i===0?'<attributes><divisions>4</divisions><time><beats>'+(a.timeSignature||'4/4').split('/')[0]+'</beats><beat-type>'+(a.timeSignature||'4/4').split('/')[1]+'</beat-type><clef><sign>'+(kind==='TAB'?'TAB':'G')+'</sign><line>'+(kind==='TAB'?'5':'2')+'</line></clef>'+'</attributes>':'')+contents+'</measure>';
  })).join('')+'</part>';
  const list=parts.map((p,i)=>'<score-part id="P'+(i+1)+'"><part-name>'+ (p==='TAB'?'Guitar TAB':'Guitar')+'</part-name></score-part>').join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="no"?><!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd"><score-partwise version="4.0"><work><work-title>'+a.title.replace(/[<&>]/g,'')+'</work-title></work><part-list>'+list+'</part-list>'+parts.map((p,i)=>makePart('P'+(i+1),p)).join('')+'</score-partwise>';
}

export default function ScoreStudio(){
  const [file,setFile]=useState<File|null>(null);
  const [title,setTitle]=useState('');
  const [formatsSelected,setFormatsSelected]=useState(['chords','tab','staff','combined']);
  const [rights,setRights]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [project,setProject]=useState<Project|null>(null);
  const [active,setActive]=useState('chords');
  const [tab,setTab]=useState<'preview'|'details'>('preview');
  const [draftJson,setDraftJson]=useState('');
  const [editError,setEditError]=useState('');
  const [recent,setRecent]=useState<Project[]>([]);

  const a=project?.analysis;

  useEffect(()=>{
    let active=true;
    try{void supabaseBrowser().from('ai_sheet_projects').select('id,title,status,analysis,output_formats,created_at').order('created_at',{ascending:false}).limit(6).then(({data})=>{if(active&&data)setRecent(data as Project[]);});}catch{}
    return ()=>{active=false;};
  },[]);
  const allMeasures=useMemo(()=>a?.sections.reduce((sum,s)=>sum+s.measures.length,0)||0,[a]);
  const allNotes=useMemo(()=>a?.sections.reduce((sum,s)=>sum+s.measures.reduce((x,m)=>x+m.notes.length,0),0)||0,[a]);
  const uncertain=a?.uncertainties?.length||0;
  const tabCount=a?.sections.reduce((sum,s)=>sum+s.measures.reduce((x,m)=>x+m.notes.filter(n=>n.string!==null&&n.fret!==null).length,0),0)||0;

  async function analyze(){
    if(!file)return setMessage('請先上傳參考樂譜。');
    if(!rights)return setMessage('請先確認你有權使用這份參考樂譜進行辨識與個人創作。');
    if(!title.trim())return setMessage('請填寫作品名稱。');
    setBusy(true);setMessage('正在安全上傳參考樂譜…');setProject(null);
    let path='';
    try{
      const db=supabaseBrowser();const {data:{user}}=await db.auth.getUser();
      if(!user)throw new Error('請先登入。');
      const ext=file.name.split('.').pop()?.toLowerCase()||'';
      const mime=file.type;
      if(!(['pdf','png','jpg','jpeg'].includes(ext))||!(['application/pdf','image/png','image/jpeg'].includes(mime)))throw new Error('目前僅支援 PDF、PNG、JPG。');
      if(file.size<=0||file.size>15*1024*1024)throw new Error('檔案大小需介於 1 byte 至 15MB。');
      path=`${user.id}/${crypto.randomUUID()}.${ext}`;
      const uploaded=await db.storage.from('ai-sheet-sources').upload(path,file,{upsert:false,contentType:mime});
      if(uploaded.error)throw new Error('上傳失敗：'+uploaded.error.message);
      setMessage('檔案已安全保存，AI 正在辨識和弦、歌詞與段落，並交叉比對公開參考版本…');
      const response=await fetch('/api/studio/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({storagePath:path,fileName:file.name,mimeType:mime,title:title.trim(),outputFormats:formatsSelected,rightsConfirmed:true})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'辨識失敗。');
      setProject(result.project);setDraftJson(JSON.stringify(result.project.analysis,null,2));setRecent(v=>[result.project,...v.filter(p=>p.id!==result.project.id)].slice(0,6));setActive(formatsSelected.includes('chords')?'chords':formatsSelected[0]||'chords');setTab('preview');setMessage('辨識完成。請先逐項校對不確定內容，再匯出樂譜。');
      path='';
    }catch(e){if(path){try{await supabaseBrowser().storage.from('ai-sheet-sources').remove([path]);}catch{}}setMessage(e instanceof Error?e.message:'發生未知錯誤。');}
    finally{setBusy(false);}
  }

  async function saveEdits(){
    if(!project)return;
    try{
      const parsed=JSON.parse(draftJson);
      if(!parsed||!Array.isArray(parsed.sections))throw new Error('資料格式不正確：sections 必須是陣列。');
      const response=await fetch('/api/studio/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({projectId:project.id,analysis:parsed})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'儲存失敗。');
      const updated={...project,analysis:parsed};setProject(updated);setRecent(v=>v.map(p=>p.id===updated.id?updated:p));setEditError('校對內容已儲存。');
    }catch(e){setEditError(e instanceof Error?e.message:'JSON 格式錯誤，請檢查後再試。');}
  }

  function printPdf(){window.print();}
  function exportCurrent(){
    if(!a)return;
    const name=safeName(a.title);
    if(active==='chords')download(name+'-和弦譜.txt',chordText(a),'text/plain;charset=utf-8');
    if(active==='tab')download(name+'-吉他TAB.txt',tabText(a),'text/plain;charset=utf-8');
    if(active==='staff')download(name+'-五線譜.musicxml',musicXml(a,'staff'),'application/vnd.recordare.musicxml+xml');
    if(active==='combined')download(name+'-五線譜加TAB.musicxml',musicXml(a,'combined'),'application/vnd.recordare.musicxml+xml');
  }

  return <div className="studio-shell" style={{maxWidth:900,margin:'0 auto'}}>
    <span className="tag">TABLO. / AI SCORE STUDIO</span>
    <h1 className="serif" style={{fontSize:'clamp(32px,5vw,46px)',marginBottom:8}}>AI 樂譜創作工作室</h1>
    <p className="muted" style={{lineHeight:1.8}}>以和弦譜為主、六線 TAB 為輔。除了辨識你上傳的主參考譜，也會搜尋公開可存取的其他吉他譜版本，交叉比對和弦、調性、Capo 與段落；不同版本不會被擅自合併，來源會列出供你校對。</p>

    {!project&&recent.length>0&&<section className="panel" style={{marginTop:20}}><h2 style={{marginTop:0}}>最近的創作</h2><div style={{display:'grid',gap:8}}>{recent.map(p=><button key={p.id} className="btn secondary" style={{textAlign:'left'}} onClick={()=>{setProject(p);setTitle(p.title);setDraftJson(JSON.stringify(p.analysis,null,2));setActive(p.output_formats.includes('chords')?'chords':p.output_formats[0]||'chords');setTab('preview');}}>{p.title} <span className="muted">· {new Date(p.created_at||Date.now()).toLocaleDateString('zh-TW')}</span></button>)}</div></section>}

    {!project&&<section className="panel" style={{display:'grid',gap:12,marginTop:22}}>
      <div style={{display:'flex',gap:10,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>
        <div><strong>先看看 TABLO. 的成品樣式</strong><p className="muted" style={{fontSize:12,margin:'4px 0 0'}}>載入你提供的《想去海邊》試作；此版本由可辨識資訊人工整理，未呼叫 AI，也不會寫入資料庫。</p></div>
        <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>{studioDemoProjects.map((demo:any)=><button key={demo.id} className="btn secondary" type="button" onClick={()=>{setProject(demo as Project);setTitle(demo.title);setDraftJson(JSON.stringify(demo.analysis,null,2));setActive('chords');setTab('preview');setMessage('已載入示範作品。模糊內容已標示待校對。');}}>載入：{demo.title}</button>)}</div>
      </div>
    </section>}
    {!project&&<section className="panel" style={{display:'grid',gap:12,marginTop:22}}>
      <h2 style={{margin:0}}>01 / 匯入參考樂譜</h2>
      <label htmlFor="studio-title">作品名稱 *</label><input id="studio-title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={150} placeholder="例如：愛錯"/>
      <label htmlFor="studio-file">參考檔案（PDF / PNG / JPG，最多 15MB）*</label><p className="muted" style={{fontSize:12,margin:0}}>檔案會先存放於你的私人工作區，再傳送至 AI 服務辨識；辨識時也會進行公開網路版本比對。網路譜只用於核對和弦與結構，不會整份複製他人的歌詞或 TAB。</p><input id="studio-file" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={busy} onChange={e=>setFile(e.target.files?.[0]||null)}/>
      {file&&<p className="muted" style={{fontSize:12,margin:0}}>{file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}
      <div style={{border:'1px solid var(--line)',borderRadius:12,padding:14}}>
        <strong>02 / 選擇輸出格式</strong>
        <p className="muted" style={{fontSize:12,margin:'5px 0 10px'}}>可一次選擇全部格式。原譜缺少足夠音符資訊時，系統會明確標示無法完整產生的項目。每位會員每日最多辨識 5 次；每次會使用網路搜尋，可能增加處理時間與 AI 費用。</p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:9}}>
          {formats.map(f=><label key={f.id} style={{display:'flex',gap:8,alignItems:'center',fontSize:14}}><input type="checkbox" checked={formatsSelected.includes(f.id)} onChange={e=>setFormatsSelected(v=>e.target.checked?[...v,f.id]:v.filter(x=>x!==f.id))}/>{f.label}</label>)}
        </div>
      </div>
      <label style={{display:'flex',gap:9,alignItems:'flex-start',fontSize:13,lineHeight:1.7}}><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)} style={{width:18,marginTop:3}}/><span>我確認自己有權將這份樂譜提供給 TABLO. 進行辨識與個人創作；我理解這不代表取得公開散布原譜或衍生作品的權利。</span></label>
      <button className="btn" type="button" disabled={busy||!formatsSelected.length} onClick={analyze}>{busy?'AI 正在辨識…':'開始辨識與整理'}</button>
      {busy&&<progress aria-label="AI 辨識進度" style={{width:'100%'}}/>}
      <p role="status" aria-live="polite" className="muted" style={{fontSize:13,margin:0}}>{message}</p>
    </section>}

    {project&&a&&<div className="studio-result" style={{display:'grid',gap:16,marginTop:22}}>
      <section className="panel" style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'center'}}>
        <div><span className="tag">辨識完成 · 待人工校對</span><h2 className="serif" style={{fontSize:27,margin:'8px 0 3px'}}>{a.title||project.title}</h2><p className="muted" style={{fontSize:12,margin:0}}>{a.artist||'歌手未辨識'} · {a.key||'調性未知'} · {a.timeSignature||'拍號未知'} · {allMeasures} 小節 · {allNotes} 個音符</p></div>
        <button className="btn secondary" onClick={()=>{setProject(null);setFile(null);setMessage('');}}>建立另一份</button>
      </section>
      <section className="panel" style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
        {formats.filter(f=>project.output_formats.includes(f.id)).map(f=><button key={f.id} type="button" className={active===f.id?'btn':'btn secondary'} onClick={()=>setActive(f.id)}>{f.label}</button>)}
        <span style={{flex:1}}/>
        <button className="btn secondary" onClick={exportCurrent}>下載此格式</button><button className="btn" onClick={printPdf}>列印 / 存成 PDF</button>
      </section>
      <section className="panel">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}><h3 style={{margin:0}}>辨識結果與校對</h3><div style={{display:'flex',gap:7}}><button className="btn secondary" onClick={()=>setTab('preview')}>樂譜預覽</button><button className="btn secondary" onClick={()=>setTab('details')}>原始辨識資料</button></div></div>
        {tab==='preview'&&<div className="score-print" style={{marginTop:16}}>
          <h2 className="serif">{a.title}</h2><p>{a.artist||''}　{a.key||''}　{a.timeSignature||''}　{a.tempo? a.tempo+' BPM':''}　{a.capo!=null?'Capo '+a.capo:''}</p>{(a.strummingPatterns?.length||0)>0&&<p><strong>刷弦：</strong>{a.strummingPatterns?.join('　／　')}</p>}
          {active==='chords'&&<div style={{marginTop:16}}>{a.sections.map((s,i)=><section key={i} style={{margin:'24px 0 30px'}}><h3 style={{fontSize:16,fontWeight:700,margin:'0 0 13px',paddingBottom:7,borderBottom:'1px solid var(--line)'}}>{s.name}</h3><div style={{fontSize:0,lineHeight:2.4}}>{s.measures.map((m,j)=>{const parts=m.lyric_segments?.length?m.lyric_segments:[{chord:m.chord,text:m.lyric_line||''}];return <span key={j} style={{display:'inline'}}><small style={{display:'inline-block',verticalAlign:'bottom',fontSize:9,color:'var(--muted)',margin:'0 4px 2px 0'}}>{m.number||j+1}</small>{parts.map((part,k)=><span key={k} style={{display:'inline-flex',flexDirection:'column',verticalAlign:'bottom',alignItems:'flex-start',margin:'0 9px 3px 0'}}><strong style={{display:'block',minHeight:18,fontSize:14,lineHeight:'18px',color:'var(--accent)',fontWeight:750}}>{part.chord||' '}</strong><span style={{display:'block',fontSize:14,lineHeight:1.8,whiteSpace:'pre-wrap'}}>{part.text||'　'}</span></span>)}</span>})}</div></section>)}</div>}
          {active==='tab'&&<pre style={{whiteSpace:'pre-wrap',overflowX:'auto',fontFamily:'monospace',lineHeight:1.7}}>{tabText(a)}</pre>}
          {(active==='staff'||active==='combined')&&<div><p className="muted">五線譜與 TAB 將以 MusicXML 匯出，可用 MuseScore 等支援 MusicXML 的軟體開啟。此處先顯示辨識音符清單，匯入後可檢查完整排版。</p>{a.sections.map((s,i)=><div key={i} style={{marginTop:12}}><strong>{s.name}</strong>{s.measures.map((m,j)=><p key={j} style={{fontFamily:'monospace',borderBottom:'1px solid var(--line)',paddingBottom:6}}>{m.number||j+1}｜{m.notes.map(n=>n.pitch? n.pitch+(n.octave??'')+' '+n.duration : n.string&&n.fret!==null? '弦'+n.string+'／'+n.fret+'格':'未辨識').join('　')||'此小節沒有可辨識音符'}</p>)}</div>)}</div>}
        </div>}
        {Array.isArray(a.reference_sources)&&a.reference_sources.length>0&&<div style={{marginTop:18,padding:12,border:'1px solid var(--line)',borderRadius:10}}><strong>網路參考版本</strong><p className="muted" style={{fontSize:12}}>以下來源僅供和弦與結構交叉比對，並非本譜內容的授權證明。</p><ul>{a.reference_sources.map((source:any,i:number)=><li key={i}><a href={source.url} target="_blank" rel="noreferrer">{source.title||source.domain||source.url}</a></li>)}</ul></div>}
        {tab==='details'&&<div style={{marginTop:16,display:'grid',gap:9}}><p className="muted" style={{fontSize:12,margin:0}}>你可以直接修改下方 JSON 中的音符、和弦、拍點與指法；按下儲存後，預覽與匯出會使用校對後資料。</p><textarea value={draftJson} onChange={e=>setDraftJson(e.target.value)} rows={18} spellCheck={false} style={{width:'100%',fontFamily:'monospace',fontSize:12,lineHeight:1.5}}/><button className="btn" onClick={saveEdits}>套用校對並儲存</button><p className="muted" role="status" aria-live="polite">{editError}</p></div>}
      </section>
      <section className="panel" style={{borderColor:uncertain?'#c99a45':undefined}}>
        <h3 style={{marginTop:0}}>校對提醒</h3>
        <div style={{display:'flex',gap:16,flexWrap:'wrap',fontSize:13}}><span>不確定項目：<strong>{uncertain}</strong></span><span>TAB 指法已辨識：<strong>{tabCount}</strong></span><span>AI 標記待校對：<strong>{project.status==='review_required'?'是':'否'}</strong></span></div>
        {uncertain>0?<ul>{a.uncertainties?.map((u,i)=><li key={i}>第 {u.page??'?'} 頁／{u.location||'位置未明'}：{u.reason}</li>)}</ul>:<p className="muted">AI 沒有額外標記不確定區域；仍建議對照原譜逐小節確認。</p>}
        {(a.observations?.length ?? 0)>0&&<ul>{a.observations?.map((o,i)=><li key={i}>{o}</li>)}</ul>}
        <p className="muted" style={{fontSize:12}}>目前辨識結果會先儲存在你的私人創作工作區，不會自動公開到 TABLO. 曲庫。請完成校對後再匯出；若原譜只提供和弦，系統不會憑空補出旋律或指彈 TAB。</p>
        <button className="btn secondary" onClick={()=>download(safeName(a.title)+'-辨識資料.json',JSON.stringify(a,null,2),'application/json')}>下載完整辨識資料</button>
      </section>
    </div>}
  </div>;
}
