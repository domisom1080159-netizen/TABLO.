import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MODEL = process.env.TABLO_AI_MODEL || 'openai/gpt-5.4';

const transcriptionPrompt = `你是 TABLO. 的樂譜辨識引擎。請忠於上傳的原始樂譜，不要改編、補寫或猜測任何看不清楚的音符。
任務：逐頁辨識可見的音樂資訊，整理為 JSON。只輸出 JSON，不要 Markdown。
規則：
1. 只記錄原譜實際可辨識的資訊；原譜沒有的音高、和弦、指法、節奏不可自行創作。
2. 不確定的音符或和弦請填 uncertain=true、confidence 0 到 1，並加入 uncertainties，說明頁碼與原因。
3. 若原譜只有和弦譜，notes 可為空陣列；不要從和弦推導不存在的旋律或 TAB。
4. string 是吉他弦號（1=高音 E，6=低音 E），fret 是品格；只有原譜明確提供或可由 TAB 直接讀出時才填，否則為 null。
5. pitch 使用 C、C#、D、Eb、E、F、F#、G、Ab、A、Bb、B；octave 為整數；duration 使用 whole、half、quarter、eighth、sixteenth 或 unknown；beat 從小節第一拍起算，可為小數。
6. 和弦譜若只有和弦名稱，保留和弦名稱與原始段落。若原譜是標準五線譜，盡量辨識音符；若是六線 TAB，辨識弦號與品格。
7. 未提供的欄位使用 null、空字串或空陣列，不得推測。
JSON 結構：
{
"title": string, "artist": string, "key": string|null, "timeSignature": string|null,
"tempo": number|null, "capo": number|null, "tuning": string|null,
"sourceType": "chords"|"staff"|"tab"|"mixed"|"unknown",
"sections": [{"name": string, "measures": [{"number": number, "chord": string|null,
"notes": [{"pitch": string|null, "octave": number|null, "duration": string,
"beat": number|null, "string": number|null, "fret": number|null,
"confidence": number, "uncertain": boolean}]}]}],
"lyrics": string, "observations": string[],
"uncertainties": [{"page": number|null, "location": string, "reason": string}]
}`;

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
        max_output_tokens: 12000,
        input: [{
          role: 'user',
          content: [
            filePart,
            { type: 'input_text', text: transcriptionPrompt + '\\n\\n這份參考樂譜的使用者標題是：' + title + '。請完整辨識並只回傳 JSON。' },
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
    analysis.sections = analysis.sections.slice(0, 120).map((section: any) => ({
      name: String(section?.name || '未命名段落').slice(0, 80),
      measures: (Array.isArray(section?.measures) ? section.measures : []).slice(0, 300).map((measure: any) => ({
        number: Number.isFinite(Number(measure?.number)) ? Number(measure.number) : 0,
        chord: measure?.chord == null ? null : String(measure.chord).slice(0, 30),
        notes: (Array.isArray(measure?.notes) ? measure.notes : []).slice(0, 80).map((note: any) => ({
          pitch: note?.pitch == null ? null : String(note.pitch).slice(0, 3),
          octave: Number.isInteger(note?.octave) ? note.octave : null,
          duration: ['whole','half','quarter','eighth','sixteenth'].includes(note?.duration) ? note.duration : 'unknown',
          beat: Number.isFinite(Number(note?.beat)) ? Number(note.beat) : null,
          string: Number.isInteger(note?.string) && note.string >= 1 && note.string <= 6 ? note.string : null,
          fret: Number.isInteger(note?.fret) && note.fret >= 0 && note.fret <= 36 ? note.fret : null,
          confidence: Math.max(0, Math.min(1, Number(note?.confidence) || 0)),
          uncertain: Boolean(note?.uncertain),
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
