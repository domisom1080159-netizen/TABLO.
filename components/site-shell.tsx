'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const themes = [
  { id: 'linen', label: '奶油紙感', swatch: '#e9e2d3' },
  { id: 'midnight', label: '午夜黑膠', swatch: '#22252d' },
  { id: 'ocean', label: '海岸藍調', swatch: '#dce9ed' },
  { id: 'lavender', label: '暮色紫霧', swatch: '#e9e2ef' },
  { id: 'matcha', label: '抹茶森林', swatch: '#e2e9dc' },
] as const;

type Theme = (typeof themes)[number]['id'];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('linen');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('tablo-theme') as Theme | null;
    if (saved && themes.some((item) => item.id === saved)) setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('tablo-theme', theme);
  }, [theme]);

  const links = [
    ['探索', '/'],
    ['更新公告', '/updates'],
    ['測試樂譜', '/test-sheet'],
    ['回饋與建議', '/feedback'],
    ['上傳樂譜', '/upload'],
    ['我的作品', '/my'],
    ['登入 / 註冊', '/login'],
  ];

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="brand" aria-label="TABLO. 首頁">
            <span className="brand-word">TABLO<span>.</span></span>
            <span className="brand-caption">GUITAR SHEET ARCHIVE</span>
          </Link>
          <button className="mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? '關閉導覽選單' : '開啟導覽選單'} onClick={() => setMenuOpen((open) => !open)}>
            <span></span><span></span><span></span>
          </button>
          <nav className={`primary-nav ${menuOpen ? 'is-open' : ''}`} aria-label="主要導覽">
            {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
          </nav>
          <label className="theme-picker">
            <span className="theme-swatch" style={{ backgroundColor: themes.find((item) => item.id === theme)?.swatch }} aria-hidden="true" />
            <span className="sr-only">選擇網站主題</span>
            <select aria-label="選擇網站主題" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
              {themes.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </header>
      <div role="status" className="test-build-banner" style={{textAlign:"center",padding:"7px 12px",fontSize:11,letterSpacing:".12em",background:"var(--panel)",borderBottom:"1px solid var(--line)"}}>TEST BUILD · v1.12.0-test.4 · 功能驗證中，尚非正式版</div>
      <main className="wrap site-main">{children}</main>
      <footer className="site-footer wrap">
        <div className="footer-brand">TABLO<span>.</span></div>
        <div>Made for people who love music.</div>
        <div>分享前請確認樂譜授權狀態。</div>
        <nav aria-label="法律與說明" style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:12,marginTop:10}}><Link href="/help">使用說明</Link><Link href="/feedback">回饋與建議</Link><Link href="/terms">使用條款</Link><Link href="/privacy">隱私政策</Link><Link href="/copyright">著作權與下架申請</Link></nav>
      </footer>
    </>
  );
}
