import type { } from 'react';

export const studioDemoProject = {
  id: 'demo-xiangquhaibian',
  title: '想去海邊',
  status: 'review_required',
  output_formats: ['chords','tab'],
  created_at: '2026-11-30T00:00:00.000Z',
  analysis: {
    title: '想去海邊',
    artist: null,
    key: 'D（Play C，Capo 2；依圖片辨識，待確認）',
    timeSignature: null,
    tempo: null,
    capo: 2,
    tuning: null,
    sourceType: 'chords',
    chord_priority: 'primary',
    tab_role: 'supplementary',
    strummingPatterns: ['保留原圖頂端刷弦符號；方向與分拍尚待高解析原圖校對'],
    chordDiagrams: [
      { chord: 'C', source_text: '原圖右側 C 和弦圖', confidence: 0.94 },
      { chord: 'E7', source_text: '原圖右側 E7 和弦圖', confidence: 0.9 },
      { chord: 'Am', source_text: '原圖右側 Am 和弦圖', confidence: 0.9 },
      { chord: 'F', source_text: '原圖右側 F 和弦圖', confidence: 0.82 },
      { chord: 'Fm', source_text: '原圖右側 Fm 和弦圖', confidence: 0.76 },
      { chord: 'G', source_text: '原圖右側 G 和弦圖', confidence: 0.9 },
      { chord: 'Dm7', source_text: '原圖右側 Dm7 和弦圖', confidence: 0.88 }
    ],
    sections: [
      { name: '主歌 A', kind: 'verse', measures: [
        { number: 1, chord: 'C', lyric_line: '等一個自然而然的晴天', notes: [] },
        { number: 2, chord: 'C', lyric_line: '我想要帶你去海邊', notes: [] },
        { number: 3, chord: 'E7', lyric_line: '去躺在這個瞬間', notes: [] },
        { number: 4, chord: 'E7', lyric_line: '（歌詞後半模糊，待校對）', notes: [] },
        { number: 5, chord: 'Am', lyric_line: '其實不需要刻意的語言', notes: [] },
        { number: 6, chord: 'Am', lyric_line: '趁現在還有一點時間', notes: [] },
        { number: 7, chord: 'F', lyric_line: '就當是最後一次', notes: [] },
        { number: 8, chord: 'F', lyric_line: '再一次和我去冒險', notes: [] }
      ]},
      { name: '主歌 B（部分辨識）', kind: 'verse', measures: [
        { number: 9, chord: 'C', lyric_line: '不想要去過濾最後的指尖（原字待確認）', notes: [] },
        { number: 10, chord: 'C', lyric_line: '還有浪潮海水的甜', notes: [] },
        { number: 11, chord: 'E7', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 12, chord: 'E7', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 13, chord: 'Am', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 14, chord: 'Am', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 15, chord: 'F', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 16, chord: 'F', lyric_line: '（歌詞模糊，待校對）', notes: [] }
      ]},
      { name: '副歌（依可見和弦整理）', kind: 'chorus', measures: [
        { number: 17, chord: 'C', lyric_line: '能不能和你…（歌詞位置待校對）', notes: [] },
        { number: 18, chord: 'C', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 19, chord: 'E7', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 20, chord: 'E7', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 21, chord: 'F', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 22, chord: 'Fm', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 23, chord: 'G', lyric_line: '（歌詞模糊，待校對）', notes: [] },
        { number: 24, chord: 'G', lyric_line: '（歌詞模糊，待校對）', notes: [] }
      ]},
      { name: 'Interlude', kind: 'interlude', measures: [
        { number: 25, chord: 'C', lyric_line: null, notes: [] },
        { number: 26, chord: 'C', lyric_line: null, notes: [] },
        { number: 27, chord: 'E7', lyric_line: null, notes: [] },
        { number: 28, chord: 'E7', lyric_line: null, notes: [] },
        { number: 29, chord: 'Am', lyric_line: null, notes: [] },
        { number: 30, chord: 'Am', lyric_line: null, notes: [] },
        { number: 31, chord: 'F', lyric_line: null, notes: [] },
        { number: 32, chord: 'G', lyric_line: null, notes: [] }
      ]},
      { name: 'Outro', kind: 'outro', measures: [
        { number: 33, chord: 'C', lyric_line: null, notes: [] },
        { number: 34, chord: 'C', lyric_line: null, notes: [] },
        { number: 35, chord: 'E7', lyric_line: null, notes: [] },
        { number: 36, chord: 'E7', lyric_line: null, notes: [] },
        { number: 37, chord: 'Dm7', lyric_line: null, notes: [] },
        { number: 38, chord: 'Dm7', lyric_line: null, notes: [] },
        { number: 39, chord: 'Fm', lyric_line: null, notes: [] },
        { number: 40, chord: 'G', lyric_line: null, notes: [] }
      ]}
    ],
    lyrics: null,
    observations: [
      '此為依使用者提供的低解析度圖片製作的版面試作，不是 AI Gateway 實際辨識結果。',
      '主譜可辨識出 C、E7、Am、F、Fm、G、Dm7 等和弦；各小節完整節拍與部分歌詞仍需原圖校對。',
      '原圖標示 KEY D、PLAY C、CAPO 2；原調與實際夾 Capo 說明仍需確認。',
      '來源沒有六線 TAB 音符資料，因此 TAB 不可用；不可從和弦自行補造。'
    ],
    uncertainties: [
      { page: 1, location: '頂端刷弦符號', reason: '解析度不足，分拍與部分方向待校對' },
      { page: 1, location: '主歌 B 歌詞', reason: '部分中文字不清楚，保留待校對標記' },
      { page: 1, location: '副歌歌詞與和弦對位', reason: '需對照更清晰原圖確認' },
      { page: 1, location: '調性標示', reason: '圖片可見 KEY D／PLAY C／CAPO 2，欄位語意待確認' }
    ],
    reference_sources: [],
    tab_supplement: { status: 'not_available', is_original_source: false, events: [], review_required: true },
    unavailable_formats: ['六線 TAB：原圖未提供可辨識音符／指法資料', '五線譜：原圖未提供旋律音符資料']
  }
} as any;
