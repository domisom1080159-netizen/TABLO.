# TABLO. v1.12.0-test.3 — Google OAuth callback recovery

**TEST BUILD — not a production release.**

## Fixed
- Middleware now recognizes a Supabase PKCE authorization `code` returned to the configured Site URL root and internally rewrites that request to the server-side `/auth/callback` route.
- The callback route exchanges the authorization code for a Supabase session and redirects to the validated in-app destination.
- This specifically addresses the observed failure where Google account selection succeeded but the browser was sent to `http://localhost:3000/?code=...` and showed `ERR_CONNECTION_REFUSED` on a deployed Preview.

## Important configuration still required
- Add the stable Vercel Preview URL to Supabase Authentication → URL Configuration → Redirect URLs:
  `https://tablo-git-fix-nextjs-app-router-structure-iyoyo1126-1748.vercel.app/**`
- Set Supabase Site URL to the intended deployed canonical site URL (not localhost) for hosted use. Keep localhost as an additional Redirect URL for local development.
- Google Cloud Authorized redirect URI remains the Supabase callback URL, not the Vercel URL.
- The middleware fallback is defensive recovery; it does not replace the required Supabase redirect allow-list.

## Verification
- Source change committed to the maintenance branch.
- CI and a fresh Vercel Preview deployment must pass before this build is considered ready.
- Real Google login, session persistence, and sign-out still require browser verification by the owner.
