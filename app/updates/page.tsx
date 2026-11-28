import { createClient } from '@supabase/supabase-js';

export const revalidate = 0;

const initialReleaseNotes = [\n  { id: 'test-v1.12.0-test.8', version: 'v1.12.0-test.8', title: 'PDF 優先下載與原始圖片格式保留', category: '改善', published_at: '2026-11-29', content: '【PDF 優先】樂譜頁面明確標示 PDF 開啟與下載，投稿說明建議優先使用 PDF。\\n\\n【原始圖片】PNG／JPG 維持原始格式預覽與下載，不會自動合併或轉換成 PDF。\\n\\n【文字譜】保留文字譜原始內容與 TXT 下載。' },\n
  { id: 'test-v1.12.0-test.4', version: 'v1.12.0-test.4', title: '測試樂譜閱讀器、收藏體驗與回饋收件匣', category: '新功能', published_at: '2026-11-29', content: '【測試樂譜】新增 TABLO. 原創練習譜頁面，供測試閱讀器操作。\\n\\n【閱讀器】新增放大、縮小、重設縮放與另存樂譜；正式作品頁共用同一閱讀器，收藏功能保留。\\n\\n【回饋與建議】新增公開回饋表單與管理員收件匣。\\n\\n【版本標記】所有歷史公告版本統一加上 TEST 標記。此版本尚非正式上線。' },
  { id: 'test-v1.12.0-test.1', version: 'v1.12.0-test.1', title: '正式上架前整體功能補強與驗收', category: '重要通知', published_at: '2026-11-28', content: '【測試版本】目前開發版本統一標記為 v1.12.0-test.1，歷史 v1.x 公告保留不變。\n\n【探索體驗】新增曲風與難度篩選、排序及分頁。\n\n【上架準備】新增使用條款、隱私政策及著作權／下架說明草案。\n\n【後續驗收】持續補強投稿體驗、會員安全、管理流程、法律聯絡窗口、錯誤處理與自動化測試；此測試版尚非正式上線版本。' },
  { id: 'v1.1.0', version: 'v1.1.0', title: '作品管理與版本更新流程', category: '新功能', published_at: '2026-11-28', content: '【我的作品】新增會員自己的作品管理入口。\n\n【作品編輯】新增作品編輯頁面，讓投稿者管理已發布的吉他譜資料。\n\n【版本更新】新增版本更新 RPC，為後續保留作品版本紀錄與更新流程建立基礎。\n\n【檢舉功能】新增檢舉表單，讓使用者能回報有問題的作品。\n\n【部署文件】補充更完整的部署說明，整理網站上線所需設定。' },
  { id: 'v1.0.0', version: 'v1.0.0', title: 'TABLO. 初始版本與公告系統建立', category: '新功能', published_at: '2026-11-28', content: '【初始網站】建立 TABLO. 吉他譜分享平台的第一個可持續開發版本。\n\n【更新公告】建立版本更新公告系統，支援公告分類、公告詳細內容、首頁最新公告，以及管理員公告管理介面。\n\n【管理方式】公告內容可由管理員維護，作為後續功能更新與修正的正式紀錄。' },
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
  // Show bundled notes until the database is seeded; always sort semantically by version.
  if (!data.length) data = initialReleaseNotes;
  data = data.map(item => ({ ...item, version: item.version.includes('-test.') ? item.version : item.version + '-test.1' }));
  const versionParts = (value: string) => {
    const match = (value || '').match(/^v?(\d+)\.(\d+)\.(\d+)(?:-test\.(\d+))?$/i);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3]), match[4] ? Number(match[4]) : 0] : [0,0,0,0];
  };
  data.sort((a, b) => {
    const av=versionParts(a.version), bv=versionParts(b.version);
    for (let i=0;i<4;i++) if (av[i]!==bv[i]) return bv[i]-av[i];
    return new Date(b.published_at).getTime()-new Date(a.published_at).getTime();
  });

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
