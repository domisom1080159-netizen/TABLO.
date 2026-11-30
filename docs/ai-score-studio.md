# TABLO. AI Score Studio

Version: v1.13.0-test.1

## Product rules
- Faithful transcription only. Never invent missing notes, chords, lyrics, fingerings, or rhythms.
- Unclear regions are stored in `analysis.uncertainties` with page/location/reason and surfaced for human review.
- Source files and transcriptions are private to their owner. AI analysis never publishes to the public song archive.
- User confirms they have the rights needed to provide a source for analysis; this is not a blanket license to redistribute the original or derivative score.

## Flow
1. Authenticated member uploads PDF, PNG, or JPG (15 MB maximum) to the private `ai-sheet-sources` bucket.
2. `POST /api/studio/analyze` creates a short-lived signed URL, fetches the owner-scoped file, and sends it to Vercel AI Gateway Responses API.
3. The server stores the structured transcription in `public.ai_sheet_projects` with `review_required` status.
4. Member reviews/edits the transcription JSON and saves through `POST /api/studio/project`.
5. The studio exports chord text, guitar TAB text, MusicXML staff, MusicXML staff + TAB, and browser print-to-PDF.

## AI runtime configuration
- Preferred authentication: Vercel OIDC in Vercel Functions.
- Alternative: set `AI_GATEWAY_API_KEY` as a sensitive Vercel environment variable.
- Optional model override: `TABLO_AI_MODEL`; default is `openai/gpt-5.4`.
- AI calls are metered by the configured AI Gateway/provider account and only happen after a member explicitly starts analysis.

## Known limitations
- OCR/transcription is a first-pass assistant, not a certified music engraver. Human comparison with the source is required.
- TAB fingering is emitted only when the source contains explicit string/fret information; chord-only sources do not generate invented TAB or melody.
- PDF output uses browser Print / Save as PDF. MusicXML is intended for notation software such as MuseScore for final engraving.
- Current review editor accepts structured JSON to allow precise correction; a graphical note-by-note editor is a future iteration.
