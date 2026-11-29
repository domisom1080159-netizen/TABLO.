import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const categories = ['功能建議','錯誤回報','樂譜問題','合作洽詢','其他'];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const category = typeof body.category === 'string' ? body.category : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!categories.includes(category)) return NextResponse.json({ error: '請選擇有效的訊息類型。' }, { status: 400 });
    if (name.length > 80 || email.length > 254 || message.length < 5 || message.length > 4000) {
      return NextResponse.json({ error: '請檢查欄位長度，回饋內容需為 5 至 4000 字。' }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Email 格式不正確。' }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) throw new Error('回饋服務尚未完成設定。');
    const supabase = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await supabase.from('feedback_messages').insert({
      category, name: name || null, email: email || null, message,
    });
    if (error) throw error;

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
          from, to: [to], subject: `TABLO. 收到新回饋：${category}`,
          text: [
            'TABLO. 收到一則新的回饋。',
            `類型：${category}`, `稱呼：${name || '未提供'}`,
            `聯絡 Email：${email || '未提供'}`, `時間：${new Date().toISOString()}`,
            '', '回饋內容：', message,
            '', '請登入 TABLO. 管理後台查看完整收件匣。',
          ].join('\n'),
        }),
      });
      emailSent = mail.ok;
      if (!mail.ok) console.error('Feedback email failed:', await mail.text());
      } catch (mailError) { console.error('Feedback email request failed:', mailError); }
    }
    return NextResponse.json({ ok: true, emailSent });
  } catch (error) {
    console.error('Feedback submission failed:', error);
    return NextResponse.json({ error: '回饋送出失敗，請稍後再試。' }, { status: 500 });
  }
}
