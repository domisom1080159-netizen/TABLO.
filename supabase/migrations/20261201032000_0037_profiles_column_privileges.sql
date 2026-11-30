-- Restrict member profile edits to public-facing profile fields.
-- RLS continues to decide which profile row a member may update.
-- This prevents changing profile identifiers, timestamps, and moderation state
-- through the Data API, even if a row-level policy matches the member's own row.

REVOKE UPDATE ON TABLE public.profiles FROM authenticated;
GRANT UPDATE (username, avatar_url) ON TABLE public.profiles TO authenticated;
