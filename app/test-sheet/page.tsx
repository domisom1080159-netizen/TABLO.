import SheetViewer from '../components/sheet-viewer';

const sample = `TABLO. 測試樂譜｜練習曲：晨光
調弦：Standard (E A D G B E)　Capo：0　難度：初級

[Intro / Verse]
e|-------0-----------0-------|
B|-----1---1-------1---1-----|
G|---0-------0---0-------0---|
D|---------------------------|
A|-3-----------2-------------|
E|---------------------------|

[Chorus]
e|-------0-----------3-------|
B|-----1---1-------0---0-----|
G|---0-------0---0-------0---|
D|---------------------------|
A|-3-----------2-------------|
E|---------------------------|

練習提示：
1. 先放慢速度，確保每根弦清楚發聲。
2. 右手可使用 P-I-M-A 指法。
3. 熟悉後再逐漸提高速度。

這是一份 TABLO. 原創測試譜，用來測試閱讀器、縮放與另存功能。
`;

export default function TestSheet(){
 return <section>
  <span className="tag">TEST SHEET LAB</span>
  <h1 className="serif" style={{fontSize:40}}>測試樂譜閱讀器</h1>
  <p className="muted">這是一份內建的原創練習譜，讓你先體驗樂譜閱讀、放大縮小與另存功能。</p>
  <div className="panel" style={{marginTop:16}}>
   <h2 style={{margin:'0 0 6px'}}>晨光｜TAB 入門練習</h2>
   <p className="muted" style={{fontSize:12,margin:0}}>TABLO. 原創測試資料 · 初級 · 標準調弦</p>
  </div>
  <SheetViewer title="晨光 - TABLO 測試樂譜" fileType="txt" textContent={sample} downloadName="TABLO-晨光-測試樂譜.txt"/>
  <p className="muted" style={{fontSize:12,marginTop:12}}>正式樂譜頁也會使用相同閱讀器；收藏功能需登入後使用。</p>
 </section>;
}
