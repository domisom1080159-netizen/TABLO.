# Google OAuth setup for TABLO.

Google OAuth cannot be enabled by frontend code alone. The Supabase Google provider currently returns `provider is not enabled`; the site owner must create and enter the OAuth credentials.

## 1. Create a Google OAuth client
1. Open Google Cloud Console and select/create a project.
2. Configure the OAuth consent screen and publish it as appropriate for your intended users.
3. Open APIs & Services → Credentials → Create Credentials → OAuth client ID.
4. Choose **Web application**.
5. Under **Authorized redirect URIs**, copy the exact callback URL shown by Supabase in Authentication → Providers → Google. It is normally shaped like `https://<project-ref>.supabase.co/auth/v1/callback`.
6. Save the client and keep the Client ID and Client Secret private.

## 2. Enable Google in Supabase
1. Open the TABLO. Supabase project.
2. Go to Authentication → Providers → Google.
3. Enable Google.
4. Enter the Google Client ID and Client Secret.
5. Save.

## 3. Allow TABLO. return URLs
In Authentication → URL Configuration:
- Set Site URL to the final production website origin once the production domain is chosen.
- Add the production callback URL: `https://<production-domain>/auth/callback`.
- Add the stable Vercel preview callback URL during testing: `https://tablo-git-fix-nextjs-app-router-structure-iyoyo1126-1748.vercel.app/auth/callback`.
- Add any additional preview URLs only when needed; avoid broad wildcard redirect rules for production.

The application requests Google OAuth with `redirectTo=<current-site-origin>/auth/callback?next=/my`.

## 4. Test
- Open the website's login page and select Google.
- Complete consent with a Google account.
- Confirm the browser returns to `/my` and the member session remains active after refresh.
- Sign out and repeat once.
- Check Supabase Auth logs for a successful OAuth login.

## Security
- Never paste the Client Secret into chat, GitHub source files, or a `NEXT_PUBLIC_*` variable.
- Store it only in Supabase's Google provider configuration.
- If Google shows `redirect_uri_mismatch`, compare the URI character-for-character with the callback URL shown in Supabase.
