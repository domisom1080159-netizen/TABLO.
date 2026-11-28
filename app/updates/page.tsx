import { createClient } from '@supabase/supabase-js';

export const revalidate = 0;

const initialReleaseNotes = [
  { id: 'v1.10.2', version: 'v1.10.2', title: '主題色彩即時預覽', category: '改善', published_at: '2026-11-28', content: '【主題提示】主題選擇器新增目前配色的小圓點預覽，切換時同步更新，讓不同主題更容易辨識。' },
  { id: 'v1.10.1', version: 'v1.10.1', title: '檢舉權限效能微調', category: '改善', published_at: '2026-11-28', content: '【資料庫效能】調整檢舉新增政策中的登入身分查詢，避免資料列逐筆重複計算，維持原有會員身分與停權檢查。' },
  { id: 'v1.10.0', version: 'v1.10.0', title: '公開資料讀取與資料庫權限修正', category: '錯誤修正', published_at: '2026-11-28', content: '【訪客瀏覽】補齊公開資料讀取權限。\n\n【管理員安全】將管理員判斷移至非公開 private schema。\n\n【會員權限】補齊投稿、作品更新與版本管理權限，保留 RLS 保護。' },
  { id: 'v1.9.0', version: 'v1.9.0', title: '五款主題與三端響應式介面', category: '新功能', published_at: '2026-11-28', content: '【主題切換】新增奶油紙感、午夜黑膠、海岸藍調、暮色紫霧與抹茶森林五款主題，並記住你的選擇。\n\n【裝置支援】針對手機、平板與桌面調整導覽、內容寬度、卡片與觸控操作。\n\n【易用性】新增鍵盤焦點提示、手機收合導覽與減少動態效果支援。' },
  { id: 'v1.8.0', version: 'v1.8.0', title: '資料庫安全與效能強化', category: '改善', published_at: '2026-11-28', content: '限制新會員初始化函式的直接呼叫，新增外鍵索引，並在首頁加入歌名與歌手搜尋。' },
  { id: 'v1.7.0', version: 'v1.7.0', title: '樂譜檔案版本不可覆寫', category: '錯誤修正', published_at: '2026-11-28', content: '已發布的樂譜檔案不可原地覆寫；更新檔案必須建立新版本，舊版本保持完整。' },
  { id: 'v1.6.0', version: 'v1.6.0', title: '投稿暫停設定的資料庫權限強化', category: '錯誤修正', published_at: '2026-11-28', content: '投稿暫停不只由前端阻擋，也由資料庫 RLS 與 Storage policy 強制執行。' },
  { id: 'v1.5.0', version: 'v1.5.0', title: '會員停權與投稿權限管理', category: '新功能', published_at: '2026-11-28', content: '管理員可暫停或恢復會員投稿權限，並由資料庫限制被停權會員的投稿行為。' },
  { id: 'v1.4.0', version: 'v1.4.0', title: '站長網站設定與投稿控制', category: '新功能', published_at: '2026-11-28', content: '新增管理後台、網站設定與全站投稿暫停控制。' },
  { id: 'v1.3.0', version: 'v1.3.0', title: '版本紀錄與安全更新', category: '新功能', published_at: '2026-11-28', content: '新增樂譜版本歷史、舊版本還原與檔案路徑驗證。' },
  { id: 'v1.2.0', version: 'v1.2.0', title: '穩定性與上線準備更新', category: '改善', published_at: '2026-11-28', content: '改善投稿交易、檔案格式與大小驗證，加入自動型別檢查及建置流程。' },
];

export default async function Updates() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let data: typeof initialReleaseNotes = [];
  if (url && key) {
    const { data: rows } = await createClient(url, key)
      .from('announcements')
      .select('id,version,title,category,content,published_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false });
    data = (rows || []) as typeof initialReleaseNotes;
  }
  // Show the bundled public release history until the first admin seeds the database.
  if (!data.length) data = initialReleaseNotes;

  return (
    <>
      <span className="tag">CHANGELOG</span>
      <h1 className="serif" style={{ fontSize: 'clamp(34px, 6vw, 48px)' }}>版本更新公告</h1>
      <p className="muted">每一次改變，都是讓音樂分享更好的開始。</p>
      <div style={{ display: 'grid', gap: 14, marginTop: 24 }}>
        {data.map((announcement) => (
          <article className="panel" key={announcement.id}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="tag">{announcement.version}</span>
              <span className="tag">{announcement.category}</span>
            </div>
            <h2 style={{ marginBottom: 5 }}>{announcement.title}</h2>
            <div className="muted" style={{ fontSize: 12 }}>{new Date(announcement.published_at).toLocaleDateString('zh-TW')}</div>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.9, marginTop: 14 }}>{announcement.content}</div>
          </article>
        ))}
      </div>
    </>
  );
}
