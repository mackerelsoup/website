# Architecture

SvelteKit 2 (Svelte 5) app on `adapter-node` that fronts a WebDAV server. Postgres stores only authorization data. Identity comes from Tailscale Serve headers. Terms: [domain.md](domain.md).

## Overview

| Concern | Where |
|---|---|
| Global hook (admin gate, identity) | [hooks.server.ts](../src/hooks.server.ts) |
| Access control | [permissions.ts](../src/lib/server/permissions.ts) + Postgres ([schema.ts](../src/lib/server/db/schema.ts)) |
| File storage | WebDAV via [webdav.ts](../src/lib/webdav.ts) |
| Upload | [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts), [finalize-upload.ts](../src/lib/server/finalize-upload.ts), [upload-state.ts](../src/lib/server/upload-state.ts), client [upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts) |
| UI | [lib/cabinet](../src/lib/cabinet/CloudFiles.svelte) (all file pages), [cloud/admin](../src/routes/cloud/admin/+page.svelte) |

Module docs: [auth-and-identity](modules/auth-and-identity.md), [permissions](modules/permissions.md), [storage-webdav](modules/storage-webdav.md), [upload-pipeline](modules/upload-pipeline.md), [file-browser-ui](modules/file-browser-ui.md), [file-cabinet](modules/file-cabinet.md), [admin-dashboard](modules/admin-dashboard.md), [disk-space](modules/disk-space.md), [database](modules/database.md).

## Routes

| Route | Purpose |
|---|---|
| `/` | Redirects to `/cloud` ([+server.ts](../src/routes/+server.ts)) |
| `/cloud` | File explorer over the root folders; offline scene if storage is down ([+page.server.ts](../src/routes/cloud/+page.server.ts)) |
| `/cloud/<root>/[...path]` | File cabinet, or a full list with `?view=list` ([+page.server.ts](../src/routes/cloud/[root=cabinet]/[...path]/+page.server.ts)) |
| `/cloud/api/search` (GET) | Names below a folder, first 150 ([+server.ts](../src/routes/cloud/api/search/+server.ts)) |
| `/cloud/api/holds` (POST) | How much folders hold ([+server.ts](../src/routes/cloud/api/holds/+server.ts)) |
| `/cloud/files` | All actions: requestFolder, rename, move, delete, deleteMany, createFolder. As a page it lists folders without a cabinet and redirects the others ([+page.server.ts](../src/routes/cloud/files/+page.server.ts)) |
| `/cloud/files/upload/init` (POST), `/check` (POST), `/chunk` (PUT), `/cloud/files/upload-progress` (GET, SSE) | Upload API: [init](../src/routes/cloud/files/upload/init/+server.ts), [check](../src/routes/cloud/files/upload/check/+server.ts), [chunk](../src/routes/cloud/files/upload/chunk/+server.ts), [progress](../src/routes/cloud/files/upload-progress/+server.ts) |
| `/cloud/files/download` (POST) | Download a selection; `?check` only reports a refusal ([+server.ts](../src/routes/cloud/files/download/+server.ts)) |
| `/cloud/file` | Streaming download proxy ([+server.ts](../src/routes/cloud/file/+server.ts)) |
| `/cloud/api/disk-space` | Disk JSON ([+server.ts](../src/routes/cloud/api/disk-space/+server.ts)) |
| `/cloud/admin` | Basic-auth dashboard ([+page.server.ts](../src/routes/cloud/admin/+page.server.ts)) |
| `/cloud/no-access` | Denial page ([+page.server.ts](../src/routes/cloud/no-access/+page.server.ts)) |

## Request flow

1. `handle` runs for every request. For admin routes (matched by `event.route.id`) it demands valid Basic credentials, else 401. It then sets `locals.tailscaleIdentity` from the `Tailscale-User-Login` / `Tailscale-User-Name` headers (in production a header-less request leaves it unset; `dev` gets a hardcoded fallback identity).
2. The route calls `getAccessLevel(login, path)` itself. There is no layout or route-group guard. It returns none for an unsafe path (`isSafePath`), so the string checked is the string storage receives. Multi-path callers (`deleteMany`, the download endpoint, listings, search and folder counts) call `loadGrants` once per request and resolve each path in memory with `resolveAccessLevel`.
3. Pages deny by 303 redirect to `/cloud/no-access`; endpoints and actions use `error` / `fail` / status codes.
4. Allowed requests go to WebDAV (file I/O) and/or Drizzle (permissions, folder requests).

Required level per caller (from code): `/cloud/files` load: any. `rename`, `delete`, `deleteMany`: `edit`, and never on a Protected Root (`canModify`). `createFolder`, upload init and chunk: `edit`. `/cloud/file`: any. `/cloud/files/download`: any, on every entry including directory contents.

## Upload pipeline (end to end)

1. Client opens an EventSource on upload-progress with a per-file `uploadId` (server creates the session on demand and binds the caller's login; another login, on the stream or on init, gets 403).
2. Before the first file of a batch, the client pre-checks target names through `/upload/check`. If any exist it asks once: overwrite, skip or keep both. Per file the client computes a deterministic `transferId` (SHA-256 of login, dest, name, size, mtime) and POSTs init with that choice. Server validates `transferId`, the numeric fields and the path, checks `edit` on `destPath`, registers the transfer owned by that login (409 if the id already belongs to another login, destination or filename), updates the choice on a resume, skips an existing target under `skip`, and returns already-received chunk indices or `done`.
3. Client PUTs missing 5 MiB chunks sequentially (3 attempts each). Chunks are written to `<tmpdir>/cloud-uploads/<transferId>/chunk.<n>`; only the owning login may PUT (403 otherwise) and access is re-checked on the stored `destPath`.
4. When all chunks are present (checked on chunk PUT, and on init for resume) one caller wins `claimFinalize`; `finalizeFile` streams chunks in order into a WebDAV PUT, emitting throttled `saving` SSE events. Only an explicit `overwrite` choice replaces a file; `skip` ignores an existing target and `keep-both` writes the next free `name (n).ext`, both refusing to replace via `If-None-Match: *`. On success `markDone` deletes the chunk dir and keeps a tombstone. `complete` is emitted when `fileIndex === totalFiles - 1`.
5. Client sees `complete`, closes the EventSource, sends the next file, and the page reloads its list once all are done. A failed file stays listed with Retry and does not stop the others.

Detail: [upload-pipeline.md](modules/upload-pipeline.md).

## In-memory state and restart behavior

| State | File | On restart |
|---|---|---|
| `transfers` map | [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) | Lost; chunk files stay in tmpdir as orphans; client re-inits and re-sends |
| `uploads` (SSE sessions, login-bound) | [upload-state.ts](../src/lib/server/upload-state.ts) | Lost; open SSE streams die and the client never gets `complete` |
| disk cache and timer | [disk-space.ts](../src/lib/server/disk-space.ts) | Re-primed at boot |
| `cachedToken` | [hooks.server.ts](../src/hooks.server.ts) | Unused |
| WebDAV auth header | [cloud/file/+server.ts](../src/routes/cloud/file/+server.ts) | Rebuilt at module load |

Stale transfers and sessions are purged opportunistically on each upload init, not by a timer: entries expire 30 min after their last activity (init/resume, accepted chunk, emitted event, or a save ending either way), and a transfer being saved (`finalizing` and not `done`) is never removed. State assumes a single process; multiple instances would break it.

## Deployment shape

- `bun run build` produces `build/` (adapter-node). [deploy.ps1](../deploy.ps1) builds and `scp`s `build/` and `package.json` to a homelab host; it does not install dependencies, copy `.env` or restart anything.
- Served behind `tailscale serve`, which injects the identity headers; the trust boundary is per [ADR 0001](../docs/adr/0001-tailscale-identity-over-better-auth.md). `ORIGIN` is the standard adapter-node variable.
- WebDAV (apparently Apache behind TLS termination; unclear) and Postgres are external. Dev Postgres: [compose.yaml](../compose.yaml).
- `WEBDAV_URL`, `WEBDAV_PASSWORD` are build-time (`$env/static/private`); `DATABASE_URL` and admin credentials are runtime.
- `df` is GNU/Linux only, so disk space works only on a Linux host.
- CI: the only workflows are the SoCLaaS pipeline and its queue ([soclaas-pipeline.md](modules/soclaas-pipeline.md)), on GitHub-hosted runners; it never deploys.
