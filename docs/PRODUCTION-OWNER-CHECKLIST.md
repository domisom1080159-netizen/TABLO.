# TABLO. production owner checklist

The codebase is prepared as a test build, but production must remain blocked until the owner completes these external setup and verification steps.

## Supabase Auth
- [ ] **Security plan decision:** Supabase leaked-password protection is available on Pro and above. If staying on the current Free plan, record this as a known limitation and decide whether to upgrade before public launch; do not assume the toggle can be enabled on Free.
- [ ] Configure a production SMTP provider for verification and password-reset emails; test delivery to multiple providers.
- [ ] Set the final production Site URL and exact allowed redirect URLs in Authentication → URL Configuration.
- [ ] Configure Google OAuth using [Google OAuth setup](./GOOGLE-OAUTH-SETUP.md).
- [ ] Confirm email verification, password reset, Google sign-in, sign-out and session persistence on the production domain.

## Public contact details and policies
- [ ] In Admin → Settings, set the general contact email and copyright/takedown email.
- [ ] Have the Terms, Privacy Policy and Copyright/Takedown process reviewed for the actual operator, jurisdiction, data retention, response timelines and legal obligations.
- [ ] Confirm the public takedown contact mailbox is monitored and define a process for rights-holder notices and counter-notices.
- [ ] Confirm the account deletion manual process and ensure a second trusted administrator exists before deleting the only admin account.

## Vercel and production
- [ ] Choose and connect the final custom domain.
- [ ] Set the production domain as the Supabase Site URL and allowlist the production callback.
- [ ] Verify Production environment variables point to the intended Supabase project; never expose a service-role key in browser variables.
- [ ] Confirm deployment, HTTPS, sitemap, robots, metadata and public pages on the production domain.
- [ ] Confirm backups, recovery access and an incident contact.

## End-to-end acceptance
- [ ] Register a fresh account and verify the email.
- [ ] Sign in/out and refresh the page; confirm the member session survives.
- [ ] Test Google OAuth after provider setup.
- [ ] Upload PDF, image and text tablature; preview, publish, download, edit and create a new version.
- [ ] Restore an older version and delete a test song; confirm Storage files are cleaned.
- [ ] Favorite/unfavorite a song; export member JSON data.
- [ ] Submit a report, verify duplicate active reports are blocked, and process the report as admin.
- [ ] Verify suspension and upload pause are enforced by the database and Storage policies.
- [ ] Submit a test account deletion request and follow the manual deletion runbook using a disposable test account.
- [ ] Confirm admin audit entries and verify non-admin users cannot access admin pages or audit records.

Do not announce the site as launched until every applicable item above has been completed and recorded.
