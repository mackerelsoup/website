# Decisions

Only decisions stated in docs or code comments. Rationale is quoted or paraphrased from the source.

| Decision | Stated rationale | Source |
|---|---|---|
| Use Tailscale Serve identity headers as sole identity; drop `better-auth` | Trust boundary is already the tailnet; a second login layer adds complexity (user table, sessions, OAuth) without meaningful security and risks drifting from header identity. Consequence: headers are spoofable if the app is exposed any other way. | [ADR 0001](../docs/adr/0001-tailscale-identity-over-better-auth.md) |
| `/cloud/admin` uses its own Basic credentials, independent of Tailscale identity and `isAdmin()` | A spoofed header cannot alone reach the provisioning tool; dashboard access is not coupled to the allowlist. Gate matches `event.route.id` so encoded paths cannot bypass; unset env vars lock it. | [ADR 0002](../docs/adr/0002-admin-dashboard-basic-auth.md), [admin-auth.ts](../src/lib/server/admin-auth.ts) |
| Hash both sides before `timingSafeEqual`; compute both halves before combining | Equal-length buffers; timing does not reveal which half was wrong | comments in [admin-auth.ts](../src/lib/server/admin-auth.ts) |
| General Grants do not cascade; personal Grants do | Example given: a general view grant on `/cloud` must not cover `/cloud/temp` | comments in [permissions.ts](../src/lib/server/permissions.ts); [CONTEXT.md](../CONTEXT.md) |
| Most specific (longest) folder path wins regardless of rank | e.g. `/cloud` is view-only but a user may have edit on a deeper folder | comments in [permissions.ts](../src/lib/server/permissions.ts) |
| Stream chunks directly to WebDAV; never assemble one temp file | No combined file is written; bytes flow through | comments in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts); former ARCHITECTURE.md (deleted 2026-12-05) |
| Atomic `claimFinalize` | Sync check-and-set is atomic on Node's event loop so two concurrent last-chunk requests cannot both write | comment in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| `markDone` keeps a lightweight record | A retried last chunk gets `finalized: true` instead of a 404 | comment in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| Reject out-of-range chunk indices; `isComplete` checks holes | Garbage index would inflate the count and corrupt assembly | comments in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| 30 min TTL for transfers and sessions | Longer than a stalled upload | comments in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts), [upload-state.ts](../src/lib/server/upload-state.ts) |
| SSE session created on demand | The client opens SSE before init runs | comment in [upload-state.ts](../src/lib/server/upload-state.ts) |
| Separate `uploadId` (SSE) and deterministic `transferId` (resume) | Re-uploading the same file resumes instead of duplicating | former ARCHITECTURE.md (deleted 2026-12-05) |
| Client must close EventSource on complete/error | Otherwise native auto-reconnect replays history and loops the UI | former ARCHITECTURE.md (deleted 2026-12-05) |
| `finalizeFile` reports errors via SSE, does not throw | Route never 500s mid-upload | former ARCHITECTURE.md (deleted 2026-12-05) |
| `moveItem` via raw fetch with `http:` Destination | Apache expects http internally | comment in [webdav.ts](../src/lib/webdav.ts) |
| `Readable.from` forced out of objectMode | Object mode breaks fetch's binary body handling | comment in [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| Disk-space CORS wildcard | Let a dev server read the deployed host's numbers | former ARCHITECTURE.md (deleted 2026-12-05), comment in the endpoint |
| Fallbacks for `crypto.subtle` / `randomUUID` and `execCommand` copy | Site may be served over plain http | comments in [upload-constants.ts](../src/lib/upload-constants.ts), [upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts) |
| Sibling filter takes injected `canSee` | Testable without a database; parent pane must not leak inaccessible Folders | [siblings.ts](../src/lib/server/siblings.ts); former ARCHITECTURE.md (deleted 2026-12-05) |
| `deleteMany` checks `edit` on every path up front | A bulk delete never half-applies on permission failure | former ARCHITECTURE.md (deleted 2026-12-05) |
| One inaccessible entry refuses the whole download | Nobody gets an incomplete zip without realising | issue #18; [download.ts](../src/lib/server/download.ts) |
| Approve uses a status guard; re-validates inside the transaction | Double-click or concurrent approve must not double-provision | comments in [folder-admin.ts](../src/lib/server/folder-admin.ts) |
| Baseline migration after `db:push` must be marked applied | Existing push-created DBs | header in [0000_rich_dust.sql](../drizzle/0000_rich_dust.sql) |
| Single-process in-memory upload state | `adapter-node` runs one process | former ARCHITECTURE.md (deleted 2026-12-05) |
| SoCLaaS pipeline: separate jobs per credential; reviewer runs from clean `main` with read-only tools; decisions in one module run from `main` | One job could let the agent leave something behind that reads later steps' secrets; Claude Code runs project hooks, so reviewing inside the agent branch could expose the token | Issue #20, [soclaas-pipeline.md](modules/soclaas-pipeline.md) |
| Agent runs start only on owner-written, owner-labelled `SoClaas-ready` issues; `ready-for-agent` means only "spec ready" | A stranger's issue must never become instructions to an agent with a shell; publishing tickets must not start runs | Issue #20 |
| `/` redirects to `/cloud` | The root had only the SvelteKit starter page | owner decision 2026-12-05; [+server.ts](../src/routes/+server.ts) |
| Tailscale OAuth helper (`getAccessToken`, `tailscale.ts`) removed | Unused; removing it drops the build-time `TAILSCALE_OAUTH_*` requirement. Bring back from git history if an online-status check is wanted. | owner decision 2026-12-05 |
| **Decided, issue #22:** remove the `ADMIN_LOGINS` allowlist and `isAdmin()`; "Admin" means whoever holds the `/cloud/admin` Basic credentials | Allowlist is empty and unrelated to the dashboard; new Tailscale users are onboarded by Folder Request + dashboard approval, or a direct dashboard Grant, so a file-browser superuser is not needed | owner decision 2026-12-05 |
| **Decided, issue #22:** the hardcoded fallback identity in `hooks.server.ts` applies only in dev | Header-less requests in production would otherwise act as the owner | owner decision 2026-12-05 |
| **Decided, issue #22:** every identity gets built-in `view` on `/` and `/cloud`; General Grant rows and their code path go away | Only tailnet users reach the app, so the grant only restated that; no SQL seeding needed for new users | owner decision 2026-12-05 |
| j = up, k = down in the file browser | Intentional, not a bug | owner decision 2026-12-05 |
| Not fixing: download access walk continuing after the tab closes; `df` being Linux-only | Low impact; disk space only runs on the Linux host, and dev reads it through the CORS wildcard | owner decision 2026-12-05 |
| **Decided, issue #35:** design mockups in `docs/design/miller/` deleted rather than fixed | `support.js` (the `<x-dc>` runtime they reference) never existed in the repo, so `Miller.dc.html` renders its `{{...}}` placeholders literally and `Miller-Upload.dc.html` 404s on the script tag; the design is fully implemented in the live files page, and the mockups are preserved in git history | issue #35, owner decision 2026-12-05 |
| Issues #23 to #35 hold the agreed fixes from the 2026-12-05 open-questions review | One issue per fix, each with decision and acceptance criteria | GitHub issues |
| **Decided, issue #31:** DiskGauge fetches `/cloud/api/disk-space` (relative); the endpoint keeps its CORS wildcard | An absolute tailnet URL ties the widget to one deployment; the wildcard is still used to point a dev server at the Linux host | issue #31, [DiskGauge.svelte](../src/routes/cloud/files/components/DiskGauge.svelte) |
| Grants load once per request; paths resolve in memory | A multi-path request (`deleteMany`, download, sibling filtering) makes a constant number of grant queries as the path count grows | issue #33; [permissions.ts](../src/lib/server/permissions.ts) |
| **Decided, issue #29:** file-browser actions catch WebDAV errors and fail the form inline; `deleteMany` deletes with `Promise.allSettled`, keeps successful deletes and reports the failed items by name | A storage blip must not 500 the browser, and a failed bulk delete must not hide which items are gone | issue #29; [+page.server.ts](../src/routes/cloud/files/+page.server.ts), [bulk-delete.ts](../src/lib/server/bulk-delete.ts) |
