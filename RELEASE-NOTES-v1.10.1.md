# TABLO. v1.10.1 — Reports policy performance patch

Release date: 2026-11-28

- Optimized the reports insert RLS policy to evaluate the authenticated user ID once per statement rather than once per row.
- Preserved reporter ownership and suspended-member checks.
- Supabase performance advisor no longer reports the reports RLS initplan issue.
