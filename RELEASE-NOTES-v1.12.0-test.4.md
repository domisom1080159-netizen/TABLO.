# TABLO. v1.12.0-test.4

**TEST BUILD — not a production release.**

- Add a dedicated original sample-sheet page at `/test-sheet`.
- Add a shared sheet reader with zoom in/out/reset and save/download controls.
- Reuse the reader on published song pages; keep favorite controls available.
- Add a public feedback and suggestions form at `/feedback`, with private admin inbox at `/admin/feedback`.
- Add migration `0026_test_build_feedback.sql`: mark all historical announcement versions as test builds and create an RLS-protected feedback inbox.
- Feedback submissions are stored for administrators. Automatic outbound email notifications are not configured in this build; admin can reply to a provided address via email link.
- Apply migration 0026 in Supabase before testing the feedback form.
- This remains a Preview/test build, not production.
