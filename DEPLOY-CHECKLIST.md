# TABLO. deployment checklist

## A. Supabase database
1. Open the Supabase project > SQL Editor.
2. Run `supabase/migrations/0001_tablo.sql` once on this new project.
3. Run `supabase/migrations/0002_version_updates.sql` once after migration 0001.
4. In Authentication > URL Configuration, set the Site URL and Redirect URLs. During local development add `http://localhost:3000/**`; add your Vercel domain after deployment.
5. In Authentication > Providers, enable Email. For Google, configure Google OAuth credentials and the Supabase callback URL shown by Supabase.
6. In Storage, confirm the `guitar-sheets` bucket exists and the policies from migration 0001 are active.

## B. First administrator
1. Register your own account through `/login` and complete email verification if required.
2. In Supabase > Authentication > Users, copy your own user UUID.
3. In SQL Editor run the following, replacing the placeholder with your UUID:

```sql
insert into public.user_roles(user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin')
on conflict (user_id) do update set role='admin';
```

Do not expose the database password, service-role key, or secret key. Only the project owner should perform this one-time administrator bootstrap.

## C. Run locally
1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or the Supabase publishable key).
3. Run `npm install`, then `npm run dev`.
4. Test sign-up, sign-in, upload, public reading, edit, new file version, text version, report submission, and announcement publishing.

## D. Deploy
1. Push this folder to a private or public GitHub repository you control.
2. Import the repository into Vercel.
3. Add the same two public environment variables in Vercel Project Settings.
4. Deploy, then add the Vercel domain to Supabase Auth URL Configuration and Google OAuth authorized redirect settings.

## Before public launch
- Test RLS with at least two member accounts and one admin account.
- Confirm member A cannot edit/delete member B's work or publish announcements.
- Confirm the admin bootstrap is performed only by the project owner.
- Add abuse/rate limiting and a documented copyright takedown process.
- Review file retention and moderation procedures.
