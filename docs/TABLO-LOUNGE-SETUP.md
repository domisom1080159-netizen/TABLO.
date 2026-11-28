# TABLO. Lounge setup and moderation

## Release scope

The first Lounge release is intentionally **manual-review first**:
- Anyone can read approved messages.
- Signed-in members can submit a message with a public nickname.
- Every new message is stored as `pending` and is invisible to other visitors until an admin approves it.
- Admins can approve, reject, or hide messages at `/admin/lounge`.
- This release does not claim AI moderation or comprehensive profanity detection.

## Database migration

Before deploying the feature, apply:

`supabase/migrations/20261129053000_0029_tablo_lounge.sql`

The migration creates `public.chat_messages`, enables RLS, grants only the required Data API access, limits inserts to the signed-in author with a pending status, blocks suspended accounts, and restricts moderation updates to admins. It also adds the table to the Realtime publication when that publication exists and the table is not already included.

Do not deploy the UI before the migration is applied; otherwise the chat component will have no table to query.

## Manual smoke test

1. As a visitor, open the home page. Approved messages should be visible, but the composer should ask the visitor to sign in.
2. As a normal member, submit a short message with a nickname. The UI should confirm that it is waiting for review; it must not appear in the public feed yet.
3. As the site admin, open `/admin/lounge`. The pending message should appear.
4. Approve it. Confirm it appears in the homepage Lounge feed.
5. Submit another message and reject it. Confirm it never appears publicly.
6. Hide an approved message. Confirm it disappears from the public feed.
7. Confirm a suspended member cannot submit a message and a non-admin cannot access the moderation page or update message status.

## Safety and operating notes

- Keep the admin role in `public.user_roles`; never use editable profile/user metadata to authorize moderation.
- Public display uses only the nickname, content, and timestamp; never expose email addresses.
- RLS is the security boundary. UI hiding alone is not moderation.
- For the initial release, all messages require manual approval. A later automated filter can flag likely spam/abuse for review, but it should not silently auto-publish borderline content.
- Establish clear community rules and a reporting workflow before opening posting to guests.
