# TABLO. Overnight Test & Owner Handoff

Build: v1.12.0-test.4 (TEST BUILD)
Branch: fix/nextjs-app-router-structure
Last architecture preparation commit: 75556632bd727cc0099b4ea16317a6ac574fe39e

## Verified in automation
- GitHub Actions run #632 completed successfully.
- npm install, dependency security audit, TypeScript check, Next.js production build and production smoke test all passed.
- This validates build and smoke tests only; it is not a substitute for real browser acceptance testing.
- The newest Preview URL is not confirmed. Do not treat an older READY deployment as containing the latest commit.

## Existing functionality to try when a current Preview is available
1. Visit /test-sheet and try zoom in/out/reset and save/download.
2. Visit /updates and check versions are in descending semantic-version order; test suffixes should sort numerically.
3. Visit /feedback and submit a sample message (avoid sensitive personal information).
4. As the site owner, sign in and visit /admin/feedback and /admin/dev-log.
5. Sign in as a normal member and confirm /admin routes are denied.
6. Upload a small test PDF/image/TAB file, open it, download it, edit metadata, upload a new version and restore the prior version.
7. Confirm a visitor can browse public sheets but cannot upload or use member-only functions.

## Data safety facts
- Existing sheet files are stored in Supabase Storage bucket `guitar-sheets`.
- Routine Vercel deployments do not overwrite Supabase Storage objects.
- The current upload pause and member suspension controls exist.
- Full-site maintenance mode is not yet implemented.
- Vercel deployment rollback does not roll back Supabase schema changes or restore deleted objects.
- An independent Storage backup and database backup/restore drill are still required before production.

## Next engineering priorities
P0:
- Implement full-site maintenance mode with an explicit admin bypass, safe allowlist for auth callback and static assets, and a clear maintenance page.
- Add independent backup inventory and restore procedure for Postgres and Storage objects; perform a restore test before launch.
- Add an admin-visible storage usage/health dashboard (show measured values only; never invent quotas).
- Verify feedback email notification path; current inbox stores submissions but automatic outbound notifications are not configured.
- Finish owner browser acceptance tests.

P1:
- Add provider-neutral file-object registry and R2 adapter behind a feature flag.
- Build copy + SHA-256 verification + reconciliation report for existing Supabase Storage objects.
- Do not delete or migrate source objects until counts, sizes and checksums match and rollback has been tested.
- Add personal library folders/collections and controlled share links.
- Build native community discussion boards before real-time chat.

P2:
- Evaluate Backblaze B2 as an independently replicated backup destination.
- Consider Google Drive import/export only; do not use personal Drive as the public canonical store.
- Consider optional Discord community bridge after moderation and privacy policies are ready.

## Owner decisions (not urgent tonight)
- Community visibility: recommended public read, signed-in member write.
- Direct messages: recommended defer until moderation/block/report controls mature.
- Google Drive: recommended optional import/export, not main storage.
- Public profile: recommended opt-in display name/avatar; hide email and private account data.
- Sharing: choose whether a member's sheet is public by default (current public archive model) and whether private/unlisted sheets should exist.

## Owner actions later
- No need to do anything while this checklist is being prepared.
- When asked to test, use only the latest Preview URL explicitly verified for the latest commit.
- Use a dedicated test song/file; do not upload copyrighted or private material for testing.
- Never paste Supabase service_role keys, Google OAuth secrets, R2 secrets or email-provider API keys into chat or GitHub.
