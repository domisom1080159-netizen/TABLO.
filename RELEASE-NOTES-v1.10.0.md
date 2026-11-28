# TABLO. v1.10.0 — Public browsing and database permissions

Release date: 2026-11-28

## Fixed
- Restored the minimum Data API table grants required for public browsing and authenticated member workflows.
- Moved the admin-check helper into a non-exposed `private` schema; the old public RPC helper is no longer executable by API roles.
- Updated RLS policies and version RPCs to use the private helper.
- Consolidated profile self/admin update policies and optimized auth helper evaluation.

## Security
- Anonymous users can read only the intended public tables and rows.
- Authenticated users receive only the table operations needed by member/admin workflows, still constrained by RLS.
- The `user_roles` table remains read-only to authenticated clients; member-facing grants do not permit self-promotion to admin.
- No service-role key is used by the browser app.

## Verification
- Supabase migration 0016 applied successfully.
- Confirmed anonymous role can execute the private admin-check helper (it returns false without an authenticated user).
- Confirmed anonymous access to published announcements succeeds without a permission error.
- Verified the public `is_admin()` function is not executable by anon.
- Full account-specific upload and admin workflow tests still require the owner's verified account.
