# TABLO. Storage and Community Architecture (Planning)

Status: design proposal only. No provider credentials, storage buckets, Discord server, or community tables are created by this document.

## Goals
- Keep the existing Next.js/Vercel website and Supabase Auth/Postgres project.
- Decouple sheet binaries from the application deployment and from the song metadata.
- Make storage providers replaceable without changing public song URLs or member workflows.
- Add a TABLO.-native community area inspired by Discord, without making Discord a requirement for using the sheet archive.
- Preserve a tested backup and restore path. Multiple providers are not automatically a backup unless objects are copied and verified.

## Storage architecture

### Recommended roles
- Supabase Postgres/Auth: users, songs, versions, permissions, provider/object metadata, moderation and audit records.
- Cloudflare R2: candidate primary object store for new sheet files (S3-compatible).
- Backblaze B2: candidate secondary/backup destination; initially manual or scheduled replication, not automatic failover until consistency and restore drills are proven.
- Supabase Storage: keep existing `guitar-sheets` objects readable during migration and as a rollback source until every object is verified in the new store.

### Provider-neutral object registry
Introduce a private storage registry with fields conceptually equivalent to:
- object_id (stable UUID)
- provider (supabase | r2 | b2 | drive)
- bucket/container and object_key
- original_filename, mime_type, byte_size, checksum_sha256
- lifecycle_state (pending | active | copying | verified | failed | archived)
- created_at, verified_at, retired_at
- song_version_id reference

Song versions should reference a stable object record rather than constructing provider URLs in the UI. A server-side resolver should issue the appropriate public URL or short-lived signed URL. Never expose R2/B2 credentials in browser code or NEXT_PUBLIC variables.

### Upload transaction
1. Authenticate and authorize the member.
2. Create a pending object record and a unique immutable object key.
3. Upload directly using a short-lived presigned URL or a server-mediated upload, with size/type limits.
4. Verify byte size and SHA-256 checksum.
5. Publish the song/version metadata only after verification.
6. On failure, keep the previous version active and clean up orphaned pending objects safely.
7. Record an audit event.

### Migration from Supabase Storage
- Inventory every current song/version object and its metadata.
- Copy to the target provider without deleting source objects.
- Compare object count, byte size, MIME type and SHA-256.
- Test PDF/image/text preview, download, edit, version restore, report/moderation and deleted-song behavior.
- Switch reads only after a complete verification report.
- Keep Supabase source objects through a rollback window; delete only after an explicit retention decision and verified independent backup.

### Capacity and cost controls
- Track bytes and request/egress usage per provider.
- Configure warning thresholds (70/85/95%) and a hard safety threshold.
- Never silently spill into a paid provider. Admin must configure a provider and spending cap first.
- Provider failover must not cause duplicate publication or data loss.
- A second provider is a backup only when replication, checksum verification, retention and restore tests exist.

## Google Drive assessment
Google Drive may be useful as an optional personal import/export or a preview/share destination for a small curated set of files. It is not recommended as the main public file CDN/object store:
- Storage is tied to the Google account's quota and ownership; it is not unlimited.
- Public traffic and API use are subject to Google API quotas and backend rate limits.
- Public preview/iframe behavior, permission inheritance and download throttling are not a dependable high-traffic delivery contract.
- A service account does not magically provide a separate unlimited Drive quota.
- Never ask members to upload private Drive credentials or expose OAuth refresh tokens.

If pursued later, use explicit owner OAuth consent or a dedicated Workspace/shared-drive policy, store tokens only server-side, use least-privilege scopes, and provide clear per-file sharing controls. Do not use Google Drive as the canonical source of truth for song versions.

## Discord-like community product

Build the community natively in TABLO. in phases:

### Phase C1 — asynchronous community (recommended first)
- Member profiles and public member pages.
- Topic-based discussion boards: 演奏交流、求譜/徵譜、器材交流、作品分享、教學與技巧.
- Posts, comments, reactions, tags, search, report, mute/block and moderator tools.
- Link a discussion to a song/version so conversations stay attached to the relevant sheet.
- Member-controlled visibility and admin moderation.

### Phase C2 — real-time chat
- Public topic channels and song-specific discussion rooms.
- Supabase Realtime only after evaluating message volume, retention, abuse controls and free-tier limits.
- Rate limits, spam controls, block/mute, report queue, retention policy and moderator audit.
- Do not promise Discord-scale capacity or voice/video hosting from the current free stack.

### Phase C3 — optional Discord bridge
- A community Discord server can be an optional external gathering place.
- Link/invite from TABLO.; do not require Discord account linking to browse or download sheets.
- Do not mirror private member data or messages without explicit consent.

## Google Drive-like user experience
The phrase “Google Drive-like” should mean:
- A personal “我的樂譜庫” with folders/collections, tags, favorites and recent items.
- Preview PDFs/images/text inside TABLO.
- Shareable read-only links with explicit visibility/expiry controls.
- Upload new versions while preserving version history.
- Download original files where copyright/owner permissions allow.

It should not mean that TABLO. stores every member's file inside the site owner's personal Google Drive.

## Security, copyright and operations
- Keep provider secrets server-only; use least privilege and rotation.
- Enforce ownership and moderation in Postgres/RLS and server routes.
- Public preview/download must respect song visibility and copyright takedown state.
- Record provider, object key and checksums; never rely only on a raw URL.
- Add maintenance mode and upload pause separately.
- Back up database and objects independently; test restores and rollback before launch.

## Proposed implementation sequence
1. Add storage provider registry and admin capacity dashboard in read-only mode.
2. Add R2 adapter and test bucket with no production cutover.
3. Add copy/verify migration tool and reconciliation report.
4. Switch new uploads to R2 behind an admin feature flag; keep existing Supabase objects intact.
5. Add scheduled verified backup to B2 or another independent provider.
6. Add personal library/folders and safe share links.
7. Ship community discussion boards and moderation.
8. Evaluate realtime chat after observing actual usage and costs.

## Decisions still required
- Whether community posts are public to visitors or members-only.
- Whether direct messages are in scope (recommend defer).
- Whether an official Discord server should exist alongside the native community.
- Whether Google Drive integration is needed for import/export only (recommended), not canonical storage.
