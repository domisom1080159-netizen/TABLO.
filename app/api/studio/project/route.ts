import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '登入狀態已失效，請重新登入。' }, { status: 401 });

  try {
    const body = await request.json();
    const projectId = String(body.projectId || '');
    const analysis = body.analysis;
    if (!/^[0-9a-f-]{36}$/i.test(projectId) || !analysis || !Array.isArray(analysis.sections)) {
      return NextResponse.json({ error: '校對資料格式不正確。' }, { status: 400 });
    }
    if (JSON.stringify(analysis).length > 1_000_000) {
      return NextResponse.json({ error: '校對資料過大，請精簡後再儲存。' }, { status: 413 });
    }
    const { data, error } = await supabase.from('ai_sheet_projects')
      .update({ analysis, status: 'review_required', updated_at: new Date().toISOString() })
      .eq('id', projectId)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();
    if (error || !data) return NextResponse.json({ error: '找不到這份私人創作，或你沒有修改權限。' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: '儲存校對內容時發生錯誤。' }, { status: 500 });
  }
}
