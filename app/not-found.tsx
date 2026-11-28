import Link from 'next/link';
export default function NotFound(){return <section className="panel" style={{maxWidth:620,margin:'40px auto',textAlign:'center'}}><span className="tag">404 / NOT FOUND</span><h1 className="serif" style={{fontSize:42}}>找不到這個頁面</h1><p className="muted">這份樂譜可能已移除，或網址有誤。</p><Link className="btn" href="/">回到樂譜資料庫</Link></section>}
