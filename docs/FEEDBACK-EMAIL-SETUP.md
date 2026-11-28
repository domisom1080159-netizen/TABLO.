# TABLO. Feedback email setup

Feedback is stored in the Supabase `public.feedback_messages` table first. Email notification is sent server-side through Resend; a mail failure never rolls back the saved feedback.

Configure these **server-only** Vercel environment variables for Preview and Production:

- `RESEND_API_KEY`: Resend API key (sensitive).
- `TABLO_FEEDBACK_TO_EMAIL`: the site owner's notification destination.
- `TABLO_FEEDBACK_FROM_EMAIL`: a sender address verified in Resend, e.g. `TABLO. <feedback@your-verified-domain>`.

Do not prefix these variables with `NEXT_PUBLIC_`. Never commit their values. After setting them, redeploy the relevant environment and submit a test feedback message. Verify both the admin inbox and the notification email. If email delivery is not configured or Resend returns an error, the API still reports the feedback as saved and the admin inbox remains the source of truth.
