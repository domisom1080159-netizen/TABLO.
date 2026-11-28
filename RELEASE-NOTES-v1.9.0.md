# TABLO. v1.9.0 — Five themes and responsive layouts

Release date: 2026-11-28

## Added
- Five selectable visual themes: Linen, Midnight Vinyl, Ocean Blue, Lavender Dusk, and Matcha Forest.
- Theme selection persists in the current browser.
- Responsive navigation with a collapsible mobile menu.
- Dedicated layout adjustments for phone (under 768px), tablet (768–1100px), and desktop (above 1100px).
- Accessible focus indicators, menu state announcements, and reduced-motion support.

## Improved
- Shared site shell and consistent header/footer across pages.
- Theme-aware panels, buttons, form fields, tags, and homepage hero.
- Wider desktop reading area and more comfortable touch targets on mobile.

## Verification
- Source committed to the preview branch.
- Vercel Preview build is triggered automatically by the branch update.
- Database changelog entry is included in `supabase/seed/announcements_after_admin.sql` and will appear once the owner account is granted the first admin role and the seed is run.
- Live authentication, upload, and account-specific admin workflows remain pending owner setup.
