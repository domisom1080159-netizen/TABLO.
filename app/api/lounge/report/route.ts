import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const allowedReasons = ['spam','harassment','hate','privacy','copyright','other'];

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get('authorization') || '';
    if (!authorization.startsWith('Bearer ')) {
      return NextResponse.json({ error: '請先登入會員。' }, { status: 401 });
    }
    const token = authorization.slice(7);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) throw new Error('Supabase 尚未完成設定。');

    // Use the caller's JWT so database RLS still enforces ownership and permissions.
    const supabase = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: '登入狀態已失效，請重新登入。' }, { status: 401 });

    const body = await request.json();
    const messageId = typeof body.messageId === 'string' ? body.messageId : '';
    const reason = typeof body.reason === 'string' ? body.reason : '';
    const details = typeof body.details === 'string' ? body.details.trim() : '';
    if (!messageId || !allowedReasons.includes(reason) || details.length > 800) {
      return NextResponse.json({ error: '請檢查檢舉資料。' }, { status: 400 });
    }

    const { error } = await supabase.from('chat_reports').insert({
      message_id: messageId,
      reporter_user_id: user.id,
      reason,
      details: details || null,
      status: 'pending',
    });
    if (error) {
      if (error.code === '23505') return NextResponse.json({ error: '你已經檢舉過這則留言，管理員會進行審核。' }, { status: 409 });
      if (error.code === '42501') return NextResponse.json({ error: '這則留言目前無法檢舉。' }, { status: 403 });
      throw error;
    }

    let emailSent = false;
    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.TABLO_FEEDBACK_TO_EMAIL;
    const from = process.env.TABLO_FEEDBACK_FROM_EMAIL;
    if (apiKey && to && from) {
      try {
      const mail = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [to],
          subject: 'TABLO. Lounge 收到新的留言檢舉',
          text: [
            'TABLO. Lounge 收到新的會員檢舉。',
            `留言 ID：${messageId}`,
            `檢舉人：${user.email || user.id}`,
            `原因：${reason}`,
            `補充說明：${details || '無'}`,
            `時間：${new Date().toISOString()}`,
            '',
            '請登入 TABLO. 管理後台 → Lounge 留言管理，進行人工審核。',
          ].join('\n'),
        }),
      });
      emailSent = mail.ok;
      if (!mail.ok) console.error('Lounge report email failed:', await mail.text());
      } catch (mailError) { console.error('Lounge report email request failed:', mailError); }
    } else {
      console.error('Lounge report saved but email environment variables are missing.');
    }

    return NextResponse.json({ ok: true, emailSent });
  } catch (error) {
    console.error('Lounge report submission failed:', error);
    return NextResponse.json({ error: '檢舉送出失敗，請稍後再試。' }, { status: 500 });
  }
}
