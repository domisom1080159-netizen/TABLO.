import './globals.css';
import { SiteShell } from '../components/site-shell';

export const metadata = {
  title: 'TABLO. — Guitar Sheet Archive',
  description: '收藏旋律，分享喜歡的歌。讓每一份吉他譜，都找到下一個演奏它的人。',
  applicationName: 'TABLO.',\n  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://tablo.vercel.app'),\n  openGraph: { title: 'TABLO. — Guitar Sheet Archive', description: '收藏旋律，分享喜歡的歌。', type: 'website', locale: 'zh_TW' },
};

export const viewport = { themeColor: '#f4f1e9' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body><SiteShell>{children}</SiteShell></body>
    </html>
  );
}
