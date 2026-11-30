import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';
import { TABLO_SCORE_PROMPT } from '@/lib/ai/tablo-score-prompt';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MODEL = process.env.TABLO_AI_MODEL || 'openai/gpt-5.4';



function extractOutputText(payload: any): string {
  if (typeof payload.output_text === 'string') return payload.output_text;
  const chunks: string[] = [];
  for (const item of payload.output || []) {
    for (const part of item.content || []) {
      if (part.type === 'output_text' && typeof part.text === 'string') chunks.push(part.text);
    }
  }
  return chunks.join('\n').trim();
}

export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: '請先登入後再使用 AI 樂譜創作。' }, { status: 401 });

  const gatewayToken = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  if (!gatewayToken) {
    return NextResponse.json({ error: 'AI 引擎尚未連線。請管理者在 Vercel 設定 AI_GATEWAY_API_KEY，或確認部署環境提供 VERCEL_OIDC_TOKEN。' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const storagePath = String(body.storagePath || '');
    const fileName = String(body.fileName || 'score');
    const mimeType = String(body.mimeType || '');
    const title = String(body.title || '').trim().slice(0, 150);
    const rightsConfirmed = body.rightsConfirmed === true;
    const outputFormats = Array.isArray(body.outputFormats)
      ? body.outputFormats.filter((item: unknown) => ['chords','tab','staff','combined'].includes(String(item)))
      : ['chords','tab','staff','combined'];

    if (!storagePath.startsWith(user.id + '/') || storagePath.includes('..')) {
      return NextResponse.json({ error: '來源檔案路徑無效。' }, { status: 400 });
    }
    if (!['application/pdf','image/png','image/jpeg'].includes(mimeType)) {
      return NextResponse.json({ error: '目前僅支援 PDF、PNG、JPG。' }, { status: 400 });
    }
    if (!title) return NextResponse.json({ error: '請先填寫作品名稱。' }, { status: 400 });
    if (!rightsConfirmed) return NextResponse.json({ error: '請先確認你有權提供這份樂譜進行辨識。' }, { status: 400 });

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: dailyCount, error: quotaError } = await supabase.from('ai_sheet_projects')
      .select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since);
    if (quotaError) return NextResponse.json({ error: '暫時無法確認今日辨識額度，請稍後再試。' }, { status: 503 });
    if ((dailyCount || 0) >= 5) return NextResponse.json({ error: '每位會員每日最多進行 5 次 AI 樂譜辨識，請明天再試。' }, { status: 429 });

    const { data: signed, error: signedError } = await supabase.storage
      .from('ai-sheet-sources').createSignedUrl(storagePath, 90);
    if (signedError || !signed?.signedUrl) {
      return NextResponse.json({ error: '無法讀取你上傳的參考樂譜。' }, { status: 403 });
    }

    const fileResponse = await fetch(signed.signedUrl, { cache: 'no-store' });
    if (!fileResponse.ok) return NextResponse.json({ error: '參考樂譜讀取失敗，請重新上傳。' }, { status: 400 });
    const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
    if (!fileBuffer.length || fileBuffer.length > MAX_FILE_SIZE) {
      return NextResponse.json({ error: '檔案大小必須介於 1 byte 至 15MB。' }, { status: 413 });
    }
    const dataUrl = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
    const filePart = mimeType === 'application/pdf'
      ? { type: 'input_file', filename: fileName.replace(/[^\w.\-\u4e00-\u9fff]/g, '_').slice(0, 120), file_data: dataUrl, detail: 'high' }
      : { type: 'input_image', image_url: dataUrl, detail: 'high' };

    const gatewayResponse = await fetch('https://ai-gateway.vercel.sh/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${gatewayToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_output_tokens: 14000,
        tools: [{ type: 'web_search', search_context_size: 'medium' }],
        tool_choice: 'required',
        include: ['web_search_call.action.sources'],
        input: [{
          role: 'user',
          content: [
            filePart,
            { type: 'input_text', text: TABLO_SCORE_PROMPT + '\n\n這份參考樂譜的使用者標題是：' + title + '。請完整辨識並只回傳 JSON。' },
          ],
        }],
        text: { format: { type: 'json_object' } },
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (!gatewayResponse.ok) {
      const detail = await gatewayResponse.text();
      console.error('TABLO AI Gateway error', gatewayResponse.status, detail.slice(0, 1200));
      const status = gatewayResponse.status === 401 || gatewayResponse.status === 403 ? 503
        : gatewayResponse.status === 429 ? 429 : 502;
      return NextResponse.json({ error: status === 429 ? 'AI 使用量暫時達到限制，請稍後再試。' : 'AI 辨識服務暫時無法完成，請稍後重試。' }, { status });
    }

    const payload = await gatewayResponse.json();
    const rawText = extractOutputText(payload);
    let analysis: any;
    try {
      analysis = JSON.parse(rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim());
    } catch {
      console.error('TABLO AI returned invalid JSON', rawText.slice(0, 1000));
      return NextResponse.json({ error: 'AI 回傳格式不完整，尚未建立作品。請重新辨識或換清晰一點的檔案。' }, { status: 502 });
    }
    if (!analysis || !Array.isArray(analysis.sections)) {
      return NextResponse.json({ error: '辨識結果缺少樂譜段落資料，請重新上傳較清晰的參考譜。' }, { status: 502 });
    }

    analysis.title = String(analysis.title || title).slice(0, 150);
    analysis.artist = analysis.artist == null ? null : String(analysis.artist).slice(0, 150);
    analysis.strumming_patterns = Array.isArray(analysis.strumming_patterns) ? analysis.strumming_patterns.slice(0, 30) : [];
    analysis.chord_priority = 'primary';
    analysis.tab_role = 'supplementary';
    analysis.reference_comparisons = Array.isArray(analysis.reference_comparisons) ? analysis.reference_comparisons.slice(0, 20) : [];
    const webSources = (Array.isArray(payload.output) ? payload.output : []).flatMap((item: any) => item?.type === 'web_search_call' ? (item?.action?.sources || []) : []).slice(0, 20);
    analysis.reference_sources = webSources.map((source: any) => ({ title: String(source?.title || '').slice(0, 300), url: String(source?.url || '').slice(0, 2048), domain: String(source?.domain || '').slice(0, 200) })).filter((source: any) => /^https:\/\//.test(source.url));
    analysis.tab_supplement = analysis.tab_supplement && typeof analysis.tab_supplement === 'object' ? analysis.tab_supplement : { status: 'not_available', is_original_source: false, events: [], review_required: true };
    analysis.chord_diagrams = Array.isArray(analysis.chord_diagrams) ? analysis.chord_diagrams.slice(0, 80) : [];
    analysis.special_instructions = Array.isArray(analysis.special_instructions) ? analysis.special_instructions.slice(0, 100) : [];
    analysis.source_notes = Array.isArray(analysis.source_notes) ? analysis.source_notes.slice(0, 100) : [];
    analysis.unavailable_formats = Array.isArray(analysis.unavailable_formats) ? analysis.unavailable_formats.slice(0, 20) : [];
    analysis.quality_issues = Array.isArray(analysis.quality_issues) ? analysis.quality_issues.slice(0, 100) : [];
    analysis.timeSignature = analysis.time_signature || analysis.timeSignature || null;
    analysis.tempo = analysis.tempo_bpm ?? analysis.tempo ?? null;
    analysis.lyrics = analysis.lyrics_full_text ?? analysis.lyrics ?? null;
    analysis.strummingPatterns = analysis.strumming_patterns;
    analysis.chordDiagrams = analysis.chord_diagrams;
    analysis.sections = analysis.sections.slice(0, 120).map((section: any) => ({
      name: String(section?.name || '未命名段落').slice(0, 80),
      kind: String(section?.kind || 'other').slice(0, 30),
      repeat: section?.repeat ?? null,
      source_marker: section?.source_marker ?? null,
      measures: (Array.isArray(section?.measures) ? section.measures : []).slice(0, 300).map((measure: any) => ({
        number: Number.isFinite(Number(measure?.number)) ? Number(measure.number) : 0,
        chord: measure?.chord == null ? null : String(measure.chord).slice(0, 30),
        chord_source_text: measure?.chord_source_text == null ? null : String(measure.chord_source_text).slice(0, 80),
        lyric_line: measure?.lyric_line == null ? null : String(measure.lyric_line).slice(0, 1000),
        lyric_alignment_uncertain: Boolean(measure?.lyric_alignment_uncertain),
        beat_count: Number.isFinite(Number(measure?.beat_count)) ? Number(measure.beat_count) : null,
        performance_marks: Array.isArray(measure?.performance_marks) ? measure.performance_marks.slice(0, 30) : [],
        notes: (Array.isArray(measure?.notes) ? measure.notes : []).slice(0, 80).map((note: any) => ({
          pitch: note?.pitch == null ? null : String(note.pitch).slice(0, 3),
          octave: Number.isInteger(note?.octave) ? note.octave : null,
          duration: ['whole','half','quarter','eighth','sixteenth'].includes(note?.duration) ? note.duration : 'unknown',
          beat: Number.isFinite(Number(note?.beat)) ? Number(note.beat) : null,
          string: Number.isInteger(note?.string) && note.string >= 1 && note.string <= 6 ? note.string : null,
          fret: Number.isInteger(note?.fret) && note.fret >= 0 && note.fret <= 36 ? note.fret : null,
          confidence: Math.max(0, Math.min(1, Number(note?.confidence) || 0)),
          uncertain: Boolean(note?.uncertain),
          rest: Boolean(note?.rest), tie: Boolean(note?.tie), dotted: Boolean(note?.dotted),
        })),
      })),
    }));
    analysis.uncertainties = Array.isArray(analysis.uncertainties) ? analysis.uncertainties.slice(0, 100) : [];
    analysis.observations = Array.isArray(analysis.observations) ? analysis.observations.slice(0, 100) : [];

    const { data: project, error: insertError } = await supabase.from('ai_sheet_projects').insert({
      user_id: user.id,
      title,
      source_file_name: fileName.slice(0, 255),
      source_storage_path: storagePath,
      source_mime_type: mimeType,
      output_formats: outputFormats.length ? outputFormats : ['chords','tab','staff','combined'],
      status: 'review_required',
      analysis,
    }).select('id,title,status,analysis,output_formats,created_at').single();

    if (insertError || !project) {
      console.error('TABLO AI project save failed', insertError?.message);
      return NextResponse.json({ error: '辨識完成，但儲存工作紀錄失敗；請稍後重試。' }, { status: 500 });
    }
    return NextResponse.json({ project });
  } catch (error) {
    console.error('TABLO AI analysis failed', error);
    const message = error instanceof Error && error.name === 'TimeoutError'
      ? '辨識時間較長，請改用較少頁數或較清晰的檔案再試。'
      : '辨識時發生錯誤，請稍後再試。';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
