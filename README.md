# TABLO.

A guitar-sheet sharing archive built with Next.js 15, Supabase and Vercel.

Current development build: `v1.12.0-test.19` (not a production release). See [Launch Readiness](./LAUNCH-READINESS.md) and [Google OAuth setup](./docs/GOOGLE-OAUTH-SETUP.md) and [account deletion procedure](./docs/ACCOUNT-DELETION-PROCESS.md) and [production owner checklist](./docs/PRODUCTION-OWNER-CHECKLIST.md) for launch operations.

## Local development
1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env.local`.
3. Fill in the Supabase project URL and anon/publishable key.
4. Run `npm install`, then `npm run dev`.

## Required environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never put a Supabase service-role key in client code, GitHub, or any `NEXT_PUBLIC_*` variable.

## Database setup
Apply migrations in order from `supabase/migrations` using the Supabase SQL Editor:
1. `0001_tablo.sql`
2. `0002_version_updates.sql`
3. `0003_atomic_song_creation.sql`
4. `0004_release_announcement.sql`
5. `0005_version_restore_and_file_validation.sql`
6. `0006_v1_3_release_announcement.sql`
7. `0007_site_settings.sql`
8. `0008_v1_4_release_announcement.sql`
9. `0009_member_suspension.sql`
10. `0010_v1_5_release_announcement.sql`
11. `0011_enforce_upload_pause.sql`
12. `0012_v1_6_release_announcement.sql`
13. `0013_immutable_sheet_files.sql`
14. `0014_v1_7_release_announcement.sql`
15. `0015_security_hardening_and_fk_indexes.sql`
16. `0016_api_grants_and_private_admin_helper.sql`
17. `0017_reports_rls_initplan_optimization.sql`
18. `0018_member_favorites.sql`
19. `0019_account_requests.sql`
20. `0020_member_avatars.sql`
21. `0021_admin_audit_logs.sql`
22. `0022_account_deletion_foreign_keys.sql`
23. `0023_prevent_duplicate_open_reports.sql`
24. `0024_admin_role_read_policy.sql`
25. `0025_remove_redundant_user_roles_policy.sql`
26. `0026_test_build_feedback.sql`
27. `0027_admin_dev_logs_public_changelog.sql`
28. `0028_public_changelog_member_facing_cleanup.sql`

The public archive currently supports title/artist search, genre and difficulty filters, sorting and pagination. Legal information pages are test drafts and require owner/legal review and a published contact channel before launch.

Before opening registration, configure the single administrator account. After the intended owner has registered and verified their email, locate that user's UUID in Supabase Authentication > Users, then run this once in SQL Editor (replace the UUID):

```sql
insert into public.user_roles(user_id, role)
values ('YOUR_AUTH_USER_UUID', 'admin')
on conflict (user_id) do update set role = 'admin';
```

After assigning the admin, run `supabase/seed/announcements_after_admin.sql` once to publish the initial release notes in the site changelog. Then run `supabase/verification/check_setup.sql` to verify the tables, RLS and Storage bucket. Do not expose the SQL Editor or service-role credentials to site visitors. The role table intentionally has no member-facing insert/update policy.

## OAuth
In Supabase Authentication > URL Configuration, set the Site URL to the deployed site and add:
- `http://localhost:3000/auth/callback`
- `https://YOUR_DOMAIN/auth/callback`

In Google Cloud OAuth settings, configure the Supabase callback URL shown by Supabase Authentication > Providers > Google.

## Verification
`npm run typecheck` and `npm run build` are run in GitHub Actions for pull requests and pushes to the maintenance branch.


## Test sheet and feedback
- `/test-sheet` provides an original sample tablature for testing zoom and save/download controls.
- Published song pages use the same sheet reader; favorites remain available for signed-in members.
- `/feedback` accepts visitor feedback and stores it in `public.feedback_messages`; admins can review messages at `/admin/feedback`.
- Apply migration `0026_test_build_feedback.sql` before using the feedback form. This build stores feedback in the database; automatic email notifications require a separately configured mail provider. Admins can reply to a provided email address from the inbox.


## Internal development log
- `/admin/dev-log` is restricted to administrators and stores engineering/deployment notes separately from the member-facing release announcements.
- Public release announcements are sorted by semantic version (including TEST suffix numbers), not by database insertion timestamp.
- Supabase Storage bucket `guitar-sheets` is a separate persistent object store from the Next.js deployment; redeploying application code does not overwrite uploaded sheet files. Keep independent backups and never use a destructive bucket reset as part of a routine deployment.
- The current admin upload switch pauses new uploads only. A full-site maintenance mode and an operator-friendly rollback runbook remain to be implemented and tested before launch.
