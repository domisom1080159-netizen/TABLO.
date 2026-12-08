# TABLO. Password Breach Screening

## Scope

The Email signup and password-reset forms call `isPasswordCompromised()` before sending a password to Supabase Auth.

- The candidate password is SHA-1 hashed locally with Web Crypto.
- Only the first five hexadecimal characters are sent to `/api/password-check`.
- The route forwards only that prefix to the free Have I Been Pwned Pwned Passwords range API.
- The padded suffix list is returned to the browser and the full hash suffix is matched locally.
- The password and complete hash are never sent to TABLO's server or to HIBP.
- Responses are not cached. A failed lookup blocks the signup/reset flow and asks the user to retry.

SHA-1 is used solely because it is the lookup format required by the Pwned Passwords range API. It is not used to store or protect account passwords. Supabase Auth continues to handle password storage.

## Important limitation

This is a client-flow guard, not a replacement for Supabase Auth's server-side leaked-password enforcement. A person who bypasses TABLO's web forms and calls Supabase Auth directly can bypass this extra check. Supabase's Before User Created hook does not receive the submitted password, and the Password Verification Attempt hook is not available on the Free plan. Keep this limitation visible in launch-readiness reviews.

## Manual verification

1. During signup, use the well-known test password `password`; it should be rejected as compromised.
2. During password reset, use the same test password; it should be rejected before `auth.updateUser` is called.
3. Use a newly generated unique password; it should proceed after a successful lookup.
4. Simulate an unavailable `/api/password-check` response; signup/reset should stop with a retry message.
5. Inspect browser network requests: TABLO should receive only the five-character prefix, and the HIBP request should also contain only that prefix. No password or complete hash should appear in either request.
6. Confirm Google OAuth and password sign-in are unchanged.
7. Run the repository typecheck and production build before merging.

## Reference

- https://haveibeenpwned.com/API/v3#PwnedPasswords
- https://supabase.com/docs/guides/auth/password-security
