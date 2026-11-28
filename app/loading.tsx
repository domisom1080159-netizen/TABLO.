export default function Loading(){
 return <section aria-live="polite" aria-busy="true" className="panel loading-screen">
  <span className="loading-spinner" aria-hidden="true"/>
  <div><span className="tag">TABLO. LOADING</span><p className="muted loading-dots">正在準備你的樂譜與頁面</p></div>
 </section>;
}
