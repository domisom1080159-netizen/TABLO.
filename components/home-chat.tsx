'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

type ChatMessage = { id: string; user_id: string; nickname: string; content: string; created_at: string };
const reportReasons = [
  ['spam','垃圾訊息或廣告'],
  ['harassment','騷擾或人身攻擊'],
  ['hate','仇恨或歧視言論'],
  ['privacy','洩漏個人資料'],
  ['copyright','侵害著作權'],
  ['other','其他原因'],
] as const;

export default function HomeChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [nickname, setNickname] = useState('');
  const [content, setContent] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportingId, setReportingId] = useState('');
  const [reportReason, setReportReason] = useState('spam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const loadMessages = useCallback(async () => {
    const db = supabaseBrowser();
    const { data } = await db.from('chat_messages')
      .select('id,user_id,nickname,content,created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(30);
    setMessages((data || []) as ChatMessage[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    const db = supabaseBrowser();
    let channel: ReturnType<typeof db.channel> | undefined;
    db.auth.getUser().then(async ({ data: { user } }) => {
      setSignedIn(Boolean(user));
      setCurrentUserId(user?.id || '');
      if (user) {
        const { data: profile } = await db.from('profiles').select('username').eq('id', user.id).maybeSingle();
        if (profile?.username) setNickname(profile.username);
      }
    });
    loadMessages();
    channel = db.channel('tablo-lounge-home')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, () => { loadMessages(); })
      .subscribe();
    return () => { if (channel) void db.removeChannel(channel); };
  }, [loadMessages]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setNotice('');
    const cleanNickname = nickname.trim();
    const cleanContent = content.trim();
    if (cleanNickname.length < 2 || cleanNickname.length > 24) { setNotice('暱稱請輸入 2–24 個字。'); return; }
    if (cleanContent.length < 2 || cleanContent.length > 800) { setNotice('留言請輸入 2–800 個字。'); return; }
    setBusy(true);
    const db = supabaseBrowser();
    const { data: { user } } = await db.auth.getUser();
    if (!user) { setNotice('請先登入會員再留言。'); setBusy(false); return; }
    const { error } = await db.from('chat_messages').insert({
      user_id: user.id, nickname: cleanNickname, content: cleanContent, status: 'pending',
    });
    if (error) setNotice('送出失敗，請稍後再試。');
    else { setContent(''); setNotice('留言已送出！管理員簡單審核通過後就會公開。'); }
    setBusy(false);
  }

  async function submitReport(event: FormEvent, messageId: string) {
    event.preventDefault();
    setReportBusy(true); setNotice('');
    const db = supabaseBrowser();
    const { data: { user } } = await db.auth.getUser();
    if (!user) { setNotice('請先登入會員再檢舉。'); setReportBusy(false); return; }
    const { error } = await db.from('chat_reports').insert({
      message_id: messageId,
      reporter_user_id: user.id,
      reason: reportReason,
      details: reportDetails.trim() || null,
      status: 'pending',
    });
    if (error) {
      setNotice(error.code === '23505' ? '你已經檢舉過這則留言，管理員會進行審核。' : '檢舉送出失敗，請稍後再試。');
    } else {
      setNotice('檢舉已送交管理員，將由管理員人工審核。');
      setReportingId(''); setReportDetails('');
    }
    setReportBusy(false);
  }

  return (
    <section id="lounge" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 12, flexWrap: 'wrap' }}>
        <div><div className="muted" style={{ fontSize: 11, letterSpacing: '.18em' }}>THE COMMUNITY</div><h2 className="serif" style={{ fontSize: 32, margin: '5px 0 4px' }}>TABLO. Lounge</h2><p className="muted" style={{ margin: 0, fontSize: 13 }}>聊聊正在練的歌、交流吉他心得，認識同樣喜歡音樂的人。</p></div>
        <span className="tag">公開留言 · 會員發言</span>
      </div>
      <div className="panel" style={{ display: 'grid', gap: 14 }}>
        {signedIn ? <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
          <label htmlFor="lounge-nickname" style={{ margin: 0 }}>你的公開暱稱</label>
          <input id="lounge-nickname" value={nickname} onChange={e => setNickname(e.target.value)} maxLength={24} minLength={2} placeholder="例如：moonlight" required />
          <label htmlFor="lounge-message" style={{ margin: 0 }}>想說些什麼？</label>
          <textarea id="lounge-message" rows={3} value={content} onChange={e => setContent(e.target.value)} maxLength={800} minLength={2} placeholder="分享最近在練的歌、推薦一首歌，或聊聊你的吉他日常…" required />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="muted" style={{ fontSize: 11 }}>留言經簡單審核通過後公開顯示。</span>
            <button className="btn" type="submit" disabled={busy}>{busy ? '送出中…' : '送出留言'}</button>
          </div>
        </form> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div><strong>加入 TABLO. 的音樂客廳</strong><p className="muted" style={{ margin: '4px 0 0', fontSize: 12 }}>登入會員即可使用自己的暱稱發言。</p></div><Link className="btn" href="/login?next=%2F#lounge">登入後留言</Link>
        </div>}
        {notice && <p role="status" aria-live="polite" className="muted" style={{ margin: 0, fontSize: 12 }}>{notice}</p>}
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}><strong style={{ fontSize: 13 }}>最近的聊天</strong><span className="muted" style={{ fontSize: 11 }}>最新 30 則公開留言</span></div>
          {loading ? <div className="muted" style={{ fontSize: 13 }}>正在載入聊天室…</div> : messages.length ? <div style={{ display: 'grid', gap: 15 }}>
            {messages.map(message => <article key={message.id} style={{ display: 'grid', gridTemplateColumns: '36px 1fr', gap: 10, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <div aria-hidden="true" style={{ width: 36, height: 36, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--accent-soft)' }}>♪</div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, flexWrap: 'wrap' }}><strong style={{ fontSize: 13 }}>{message.nickname}</strong><span className="muted" style={{ fontSize: 10 }}>{new Date(message.created_at).toLocaleString('zh-TW')}</span><span className="tag" style={{fontSize:9,padding:'3px 6px'}}>已通過人工審核</span></div>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, margin: '4px 0 0', fontSize: 13 }}>{message.content}</p>
                {signedIn && currentUserId !== message.user_id && <div style={{marginTop:7}}>
                  {reportingId === message.id ? <form onSubmit={e=>submitReport(e,message.id)} style={{display:'grid',gap:7,maxWidth:440,padding:10,border:'1px solid var(--line)',borderRadius:6}}>
                    <label htmlFor={'report-reason-'+message.id}>檢舉原因</label>
                    <select id={'report-reason-'+message.id} value={reportReason} onChange={e=>setReportReason(e.target.value)}>{reportReasons.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
                    <textarea rows={2} maxLength={800} value={reportDetails} onChange={e=>setReportDetails(e.target.value)} placeholder="補充說明（選填）"/>
                    <div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="btn" type="submit" disabled={reportBusy}>{reportBusy?'送出中…':'送出檢舉'}</button><button className="btn secondary" type="button" onClick={()=>setReportingId('')}>取消</button></div>
                  </form> : <button type="button" className="btn secondary" style={{minHeight:30,padding:'4px 9px',fontSize:10}} onClick={()=>{setReportingId(message.id);setReportReason('spam');setReportDetails('');}}>檢舉留言</button>}
                </div>}
              </div>
            </article>)}
          </div> : <div className="muted" style={{ fontSize: 13 }}>聊天室還很安靜，成為第一位留言的人吧！</div>}
        </div>
      </div>
      <p className="muted" style={{ fontSize: 11, margin: 0 }}>請尊重其他使用者；禁止騷擾、人身攻擊、歧視、垃圾訊息及公開他人個資。檢舉由管理員人工審核。</p>
    </section>
  );
}
