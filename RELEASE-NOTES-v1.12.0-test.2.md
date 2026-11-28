# TABLO. v1.12.0-test.2

**TEST BUILD — not a production release.** Historical releases v1.0.0–v1.11.0 and v1.12.0-test.1 remain preserved.

## Changes in test.2
- Password reset request now handles network/API errors and always releases the busy state.
- Password update page handles expired/used reset sessions with a clear recovery message and always releases the busy state.
- Middleware now redirects anonymous requests to protected routes immediately when no Supabase auth cookie exists, and verifies any present token cryptographically before access.
- Middleware checks protected paths before contacting Supabase, avoiding unnecessary Auth network calls for public pages while preserving member/admin route guards.
- CI public-route smoke tests now include `/auth/reset-password`.
- Version number updated to `1.12.0-test.2`.

## Live preview verification (test.1 source deployment)
- Home, updates, login, terms, privacy: HTTP 200.
- Unauthenticated `/my`, `/admin`, `/upload`, and report route: HTTP 307 to login with the requested destination preserved.
- Supabase Auth Google authorize endpoint currently returns HTTP 400 `provider is not enabled`; Google OAuth is still blocked on owner-side provider configuration.
- Supabase Auth security advisor still reports leaked-password protection disabled; this feature is not available on the project's current Free plan.
- No real owner-password login or password-reset email was triggered during automated smoke tests.

## Required next owner actions
1. Configure Google OAuth Client ID/Secret in Supabase Authentication → Providers → Google. Do not put the Client Secret in GitHub, chat, or a NEXT_PUBLIC variable.
2. Configure a production SMTP provider and test email verification/password reset delivery.
3. Decide whether to upgrade Supabase to Pro for leaked-password protection, or document acceptance of the Free-plan limitation before launch.
4. Perform one real browser login and password reset with the owner account; verify the session survives refresh and sign-out works.

Preview remains isolated from production. Do not merge or announce launch until all P0 checks pass.

- Latest GitHub Actions run #560 passed npm audit, TypeScript, Next.js production build and all public/protected route smoke tests.
- Latest Vercel Preview for commit `410bf01` is READY and uses the stable branch alias: https://tablo-git-fix-nextjs-app-router-structure-iyoyo1126-1748.vercel.app
