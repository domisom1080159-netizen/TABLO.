# TABLO. Account deletion operations

This is the current manual procedure for processing a member's account-deletion request. The website collects and tracks requests, but does not delete accounts automatically.

## Before deleting an account
1. Open Admin → Data Rights Requests and set the request to **Processing**.
2. Verify the request with the member through their authenticated account. Do not rely only on a display name.
3. Confirm whether the member wants to download their JSON data export and any original PDF/image files first.
4. Check whether the account is an administrator. Never delete the last administrator account; transfer admin responsibility to another trusted owner first.

## Remove the member's uploaded files
TABLO. stores member uploads under a folder named with the member's UUID:
- `guitar-sheets/<user-id>/...` — original PDF/image uploads.
- `member-avatars/<user-id>/...` — profile avatar uploads.

Use Supabase Storage → Buckets to remove every object in that member's folder from both buckets. Do not delete rows directly from `storage.objects`; use the Storage interface/API so the underlying objects are removed as well.

## Delete the Auth user
After confirming file cleanup:
1. Open Supabase Authentication → Users.
2. Find the exact user by verified account identity.
3. Delete the Auth user.
4. Verify that the user no longer exists and that their owned songs are removed.

Migration `0022_account_deletion_foreign_keys.sql` configures database references:
- The member's own songs and their versions are deleted with the account.
- Versions they created on another member's song remain, but creator attribution becomes null.
- Existing reports and announcements remain, but reporter/author attribution becomes null.
- Favorites, profile, role and request rows linked to the account are removed.
- Audit rows remain, with the deleted actor reference set to null.

## Close out
- Record completion in the admin's internal process notes.
- Do not mark the request complete until Storage cleanup and Auth deletion are both verified.
- If Storage cleanup fails, keep the request in Processing and retry; do not delete the Auth user first.
- If the target is the last administrator, stop and arrange a trusted replacement admin before proceeding.

This procedure is manual and requires the site owner to perform the deletion in Supabase. Automating it would require a separately secured admin-only Edge Function and should not be exposed through a public client key.
