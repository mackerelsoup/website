# Server-side slice (hooks, $lib, server routes, config)

Verified against code on branch `main`, 2026-12-01. Line numbers are approximate. No secret values are recorded; env vars are listed by name only.

## 1. Purpose of the slice

Everything that runs on the server of the Tailscale-gated WebDAV drive:
- A global request hook that gates `/cloud/admin` with HTTP Basic and derives the Tailscale Identity.
- A permission engine (Folders, Grants, Access Levels, Protected Roots) stored in Postgres through Drizzle.
- A WebDAV client wrapper that all storage I/O goes through.
- A chunked upload pipeline: init, chunk PUT, finalize-to-WebDAV, SSE progress.
- Streaming file download, a disk-space endpoint, the file-browser load/actions, and the admin dashboard load/actions.
- Build, deploy and tooling configuration.

Storage is WebDAV (an Apache-like server on the homelab, username hard-coded as `homelab`). Postgres holds only authorization data (`folder`, `folder_permission`, `folder_request`). File contents and metadata live in WebDAV only.

## 2. Key components and responsibilities

### Hook and types
- `src/hooks.server.ts`: the single `handle`. It imports `$lib/server/disk-space` for its side effect, which starts the poll timer at boot.
  - It gates admin routes by `event.route.id` using `isAdminRoute` and `isValidAdminAuth`. On failure it returns 401 with a `WWW-Authenticate: Basic realm="admin"` header.
  - It reads the `Tailscale-User-Login` and `Tailscale-User-Name` headers into `locals.tailscaleIdentity`.
  - It also contains an unused `getAccessToken()` (Tailscale OAuth client-credentials fetch with in-memory caching). The call is commented out, but the module still imports `TAILSCALE_OAUTH_CLIENT` and `TAILSCALE_OAUTH_PASSWORD` from `$env/static/private`, so those vars must exist at build time.
- `src/app.d.ts`: declares `App.Locals.tailscaleIdentity?: { login: string; name: string | null }`. Nothing else is declared.

### `src/lib` (importable from client code unless under `server/`)
- `src/lib/webdav.ts`: thin wrapper over the `webdav` npm client. Every function takes `(url, username, password, ...)` explicitly. It uses `getClient` for everything except `moveItem`, which uses a raw `fetch` with the `MOVE` method (see gotchas).
- `src/lib/tailscale.ts`: `getDevices` and `getOnlineStatus` against the Tailscale API. Nothing in the slice imports them. ARCHITECTURE.md also says they are not wired in.
- `src/lib/upload-constants.ts`: `CHUNK_SIZE` (5 MiB, commented "keep server in sync"), `computeTransferId`, `totalChunks`. Used by the client (`upload.svelte.ts`). `computeTransferId` is a SHA-256 hex of `destPath::filename::size::lastModified`, with a weak non-crypto fallback when `crypto.subtle` is missing. The server does not import it.
- `src/lib/index.ts`: placeholder comment only. `src/lib/assets/favicon.svg` is 0 bytes.

### `src/lib/server`
- `db/index.ts`: builds the `postgres` client and a Drizzle instance with the schema. It throws at import time if `DATABASE_URL` is unset.
- `db/schema.ts`: three tables (see section 4).
- `permissions.ts`: the access-control core.
  - `isAdmin` uses a hardcoded `ADMIN_LOGINS` set that is empty (the only entry is commented out).
  - `getAccessLevel`, `hasAccess`, `grantAccess`, `revokeAccess`, `listPermissions` and `listGeneralViewOnlyFolders`.
  - It re-exports `normalizePath`. The private `pathCovers` does segment-aware prefix matching.
- `path-utils.ts`: `normalizePath`, `validateFolderName` (single segment, max 64 characters, `[A-Za-z0-9 ._-]`, no leading dot, no slashes) and `validateFolderPath` (every segment must pass `validateFolderName`).
- `protected-roots.ts`: `PROTECTED_ROOTS` is `/` and `/cloud`, with `isProtectedRoot`, `assertEditGrantAllowed` and `assertFolderProvisionAllowed`. The assert functions throw.
- `folder-admin.ts`: `approveFolderRequest(id, rawPath)` and `denyFolderRequest(id)`.
- `admin-auth.ts`: `isAdminRoute(routeId)` and `isValidAdminAuth(header, user, pass)`. Constant-time comparison by SHA-256-hashing both sides, both halves evaluated before combining, fails closed when either credential is unset or empty.
- `chunk-transfer.ts`: in-memory registry of chunked transfers plus on-disk chunk files under `<os tmpdir>/cloud-uploads/<transferId>/chunk.<n>`.
- `finalize-upload.ts`: `finalizeFile(transfer, ctx)` streams chunks into WebDAV once, using `claimFinalize` for exactly-once behaviour. It reports progress and errors through SSE events rather than throwing.
- `upload-state.ts`: per-`uploadId` session with an event log, an `EventEmitter` and activity timestamps.
- `safe-path.ts`: `resolveUploadPath(destPath, filename)` returns the normalized joined path, or null if it escapes `destPath`. Filenames with subdirectories are allowed, for folder uploads.
- `siblings.ts`: `visibleSiblings(entries, current, canSee)` filters the parent-pane sibling directories by access. `canSee` is injected, so the rule is testable without a database.
- `disk-space.ts`: runs `df -B1 --output=size,used,avail /` at import time and every 10 s. Exposes `getCachedDiskSpace`, `getFreshDiskSpace` and `getDiskSpaceError`.
- Tests (`bun test`): `admin-auth.test.ts`, `path-utils.test.ts`, `protected-roots.test.ts`, `siblings.test.ts`. There is also `src/routes/cloud/files/format.test.ts`, which tests client-side `format.ts` (not this slice). No tests exist for `permissions.ts`, the upload pipeline, `webdav.ts`, `folder-admin.ts` or the routes.

### Routes (server files)
- `src/routes/cloud/+page.server.ts`: health check. It calls WebDAV `exists('/')`, and on success redirects 302 to `/cloud/files`. On failure it returns `{ isOnline: false }`. It logs the WebDAV URL to the console on every load.
- `src/routes/cloud/files/+page.server.ts`: file browser `load` and form actions.
- `src/routes/cloud/files/upload/init/+server.ts` (POST), `.../upload/chunk/+server.ts` (PUT), `.../upload-progress/+server.ts` (GET, SSE).
- `src/routes/cloud/file/+server.ts`: GET, streaming proxy of a WebDAV file.
- `src/routes/cloud/api/disk-space/+server.ts`: GET, JSON.
- `src/routes/cloud/admin/+page.server.ts`: admin dashboard `load` and actions.
- `src/routes/cloud/no-access/+page.server.ts`: echoes the denied path and login.

### Config and tooling
- `package.json`: Bun is the package manager and test runner (`bun.lock`; `test` is `bun test`). Scripts: `dev`, `build`, `preview`, `check`, `lint` (prettier check plus eslint), `format`, `db:start` (`docker compose up`), `db:push`, `db:generate`, `db:migrate`, `db:studio`. Runtime `dependencies` are only `postgres`, `webdav`, `unplugin-icons` and `html2canvas`; `drizzle-orm`, `adapter-node` etc. are devDependencies. There is no `better-auth` dependency any more.
- `svelte.config.js`: `adapter-node` with `vitePreprocess`, nothing else.
- `vite.config.ts`: plugins tailwindcss, sveltekit, devtoolsJson, `unplugin-icons` (svelte compiler).
- `drizzle.config.ts`: schema `src/lib/server/db/schema.ts`, dialect postgresql, `strict` and `verbose` on. Throws if `DATABASE_URL` is unset.
- `drizzle/0000_rich_dust.sql` plus `meta/`: single baseline migration for all three tables. Its header comment says an existing database created via `db:push` must have 0000 marked as applied before `drizzle-kit migrate`.
- `compose.yaml`: local dev Postgres (`db` service, port 5432, volume `pgdata`). It contains a hard-coded dev credential; the value is deliberately not repeated here.
- `deploy.ps1`: runs `bun run build`, then `scp`s `build/` and `package.json` to a homelab host path. It does not restart a service, install dependencies or copy `.env`.
- `eslint.config.js` (flat config: ts-eslint, svelte, prettier, ignores via `.gitignore`, `no-undef` off), `.prettierrc` (tabs, single quotes, no trailing commas, width 100, svelte and tailwind plugins), `tsconfig.json` (extends `.svelte-kit/tsconfig.json`, strict, `checkJs`).

## 3. Public interfaces

### HTTP endpoints
Paths are under `/cloud`. "Access" means `getAccessLevel(locals.tailscaleIdentity?.login, path)`.

| Endpoint | Behaviour |
|---|---|
| `GET /cloud` | Page load. 302 to `/cloud/files` if WebDAV is reachable, else `{ isOnline: false }`. |
| `GET /cloud/files?path=` | Page load (shape below). |
| `POST /cloud/files/upload/init` | JSON body `{ uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles }`. |
| `PUT /cloud/files/upload/chunk` | Query `transferId`, `uploadId`, `index`, `fileIndex`, `totalFiles`; body is raw chunk bytes. |
| `GET /cloud/files/upload-progress?id=<uploadId>` | SSE stream. |
| `GET /cloud/file?path=` | Streaming file download. |
| `GET /cloud/api/disk-space` | Disk usage JSON. |
| `GET /cloud/no-access?path=` | Page load, returns `{ path (default '/'), login (or null) }`. |
| `/cloud/admin` | Page load plus actions, Basic-auth gated. |

Responses and status codes:
- `POST .../upload/init`:
  - 400 `Invalid path` if `resolveUploadPath` returns null.
  - 403 `Forbidden` unless the access level on `destPath` is exactly `edit`.
  - 200 JSON `{ received: number[], done: boolean }`. `done: true` means every chunk was already on disk or the transfer was already done; finalize is triggered here and the client should skip the file.
  - Other body fields are not validated (types, size, `totalChunks`, `uploadId`, `transferId`).
- `PUT .../upload/chunk`:
  - 400 if `transferId` or `uploadId` is missing. 404 `Unknown transfer`.
  - 403 `Forbidden`: access on the stored `transfer.destPath` must be `edit`.
  - 200 `{ index, finalized: true }` if the transfer is already done.
  - 400 with `String(e)` if `writeChunk` rejects (index out of range).
  - 200 `{ index, finalized }`. `finalized: true` means this request ran `finalizeFile`, so the last chunk's response is delayed until the WebDAV write ends. The flag is set before the write finishes and `finalizeFile` swallows errors, so `true` does not guarantee success; failure is only visible via SSE.
- `GET .../upload-progress`: `text/event-stream`, no-cache; each message is `data: <JSON UploadEvent>`.
  - Replays all prior events, then streams live ones; closes on `complete` or `error`.
  - No authentication or ownership check on `id`: any caller with the `uploadId` can read the session. It creates a session on demand for any `id`, including an empty string.
  - No `cancel` hook, so if the client disconnects the listener stays registered (small leak until the session is purged).
- `GET /cloud/file`:
  - 400 if `path` is missing; 403 if the user has no access (view or edit suffices).
  - Forwards `Range`, `If-None-Match` and `If-Modified-Since` upstream.
  - Upstream 304 passes through. Other non-ok upstream becomes 404 (when upstream is 404) or 502. A fetch failure gives 502.
  - On success returns the upstream status (200 or 206) with passthrough of content-type, content-length, content-range, accept-ranges, etag, last-modified, plus `Content-Disposition: inline` and `Cache-Control: private, max-age=300`.
- `GET /cloud/api/disk-space`: 200 `{ totalBytes, usedBytes, freeBytes, checkedAt }`, or 503 `{ error }` when `df` is unavailable (for example on Windows dev machines). Sends `Access-Control-Allow-Origin: *`. Value is cached, up to 10 s stale.

### Load and action shapes
- `cloud/files` `load` returns `{ files: FileStat[] (WebDAV listing), path, accessLevel: 'view'|'edit', requestState: 'pending'|'eligible'|null, siblings: {basename, filename}[], error?: true }`.
  - No access: 303 redirect to `/cloud/no-access?path=<encoded>`.
  - If the WebDAV listing throws it returns `files: []`, `siblings: [here]` and `error: true`, keeping `accessLevel`.
  - `requestState` is computed only when `path === '/'`.
  - `siblings` is `[]` for `/`; otherwise the visible sibling directories of the parent plus the current one. With no access on the parent, only the current folder.
- `cloud/files` form actions:
  - `requestFolder` (field `name`): 401 if no identity, 400 on validation error, 409 if state is not `eligible`. Inserts a pending `folder_request`; a unique violation (pg code 23505) maps to 409. Success returns `{ success: true, message }`.
  - `rename` (`path`, `newName`, `returnPath`, `isDirectory`): checks only that the user has any access, then `moveItem`, then 303 to `/cloud/files?path=<returnPath>`. `newName` is not validated.
  - `delete` (`path`, `returnPath`, `isDirectory`): any access level suffices. Redirects back afterwards.
  - `deleteMany` (repeated `path` and `isDirectory`, plus `returnPath`): requires `edit` on every path, otherwise `fail(403)`. Deletes in parallel, then redirects back.
  - `createFolder` (`name`, `returnPath` as parent): requires `edit` on the parent. `fail(400)`, `fail(403)`, `fail(409, "<name> already exists")`. On success returns `{ success: true }` (no redirect).
- `cloud/admin` `load` returns `{ requests: pending folder_request rows (oldest first), folders: all folder rows sorted by path, grants: [{ id, path, login (null = General Grant), access }] }`. A grant whose folder is missing shows path `?`.
- `cloud/admin` actions:
  - `approve` (`id`, `path`): runs `approveFolderRequest`.
  - `deny` (`id`).
  - `revoke` (`id`): deletes a `folder_permission` row.
  - `grant` (`path`, `login`, `access`): 400 on an invalid access value.
  - Any thrown error becomes `fail(400, { message })`; success returns `{ success: true }`.
  - `grant` cannot create a General Grant because `login` is required and trimmed (see open questions).

### Exported library functions
- `permissions.ts`: `isAdmin`, `normalizePath` (re-export), `listPermissions`, `listGeneralViewOnlyFolders`, `getAccessLevel`, `hasAccess`, `grantAccess(folderPath, login, access, tx?)`, `revokeAccess(id)`, types `FolderPermissionRow` and `FolderRow`.
- `webdav.ts`: `getClient`, `listDirectory`, `readFile`, `writeFileStream(..., content, onProgress?)`, `deleteItem`, `moveItem`, `createDirectory`, `exists`.
- `chunk-transfer.ts`: `createChunkTransfer`, `getTransfer`, `receivedChunks`, `writeChunk`, `isComplete`, `assemble`, `streamChunksInOrder`, `claimFinalize`, `markDone`, `cleanupStaleTransfers`.
- `upload-state.ts`: `uploads` map, `createUploadSession`, `getUploadSession`, `getOrCreateUploadSession`, `emitUploadEvent`, `cleanupStaleSessions`. Event union: `{saving, filename, written, total}`, `{complete}`, `{error, message}`.

## 4. Data models

### Postgres (Drizzle, `src/lib/server/db/schema.ts`; migration `drizzle/0000_rich_dust.sql`)
- `folder`: `id` serial PK; `path` text not null unique (normalized: leading slash, no trailing slash); `label` text nullable ("optional friendly name for the admin UI", but nothing in the slice reads or writes it); `created_at` timestamp default now.
- `folder_permission`: `id` serial PK; `folder_id` integer not null, FK to `folder.id` ON DELETE CASCADE; `tailscale_login` text nullable (null means General Grant); `created_at` timestamp default now; `access` text not null (by convention `'view'` or `'edit'`, no DB check constraint). Unique on (`folder_id`, `tailscale_login`). In Postgres NULLs are distinct, so this does not prevent duplicate General Grants on one folder.
- `folder_request`: `id` serial PK; `tailscale_login` text not null; `requested_name` text not null; `status` text not null default `'pending'` (convention: pending, approved, denied; no check constraint); `created_at` timestamp default now. Partial unique index `folder_request_one_pending_per_login` on `tailscale_login` where `status = 'pending'`, the concurrency guard for the request action.
- Only one migration exists (`drizzle/meta/` holds the journal and snapshot).

### In-memory state (per Node process, lost on restart)
- `chunk-transfer.ts` `transfers: Map<transferId, ChunkTransfer>`; record fields `transferId`, `destPath`, `filename`, `size`, `totalChunks`, `createdAt`, `dir`, `finalizing`, `done`. Chunk files on disk at `<tmpdir>/cloud-uploads/<transferId>/chunk.<index>`.
- `upload-state.ts` `uploads: Map<uploadId, { events[], emitter, createdAt, lastActivity }>`. The event log is unbounded within a session.
- `disk-space.ts` module-level `cached` and `lastError`.
- `hooks.server.ts` `cachedToken` (unused since the call is commented out).
- `routes/cloud/file/+server.ts` builds the WebDAV Basic auth header once at module load.

## 5. Dependencies in and out

### Calls into the slice
- Client `upload.svelte.ts` and the `.svelte` pages (other agent) call the upload endpoints, `/cloud/file`, `/cloud/api/disk-space` and the form actions. `upload.svelte.ts` imports `upload-constants.ts`.
- SvelteKit invokes `handle` for every request.

### Calls out
- WebDAV server via `WEBDAV_URL` and `WEBDAV_PASSWORD` (`$env/static/private`). The username `homelab` is a constant duplicated in `finalize-upload.ts`, `folder-admin.ts`, `cloud/+page.server.ts`, `cloud/files/+page.server.ts` and `cloud/file/+server.ts`.
- Postgres via `DATABASE_URL` (`$env/dynamic/private`).
- Tailscale API (`api.tailscale.com`): only the dead code in `hooks.server.ts` and `tailscale.ts`.
- OS: `df` subprocess and the tmpdir filesystem for chunks.

### Environment variable names
- Referenced in code: `DATABASE_URL`, `WEBDAV_URL`, `WEBDAV_PASSWORD`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `TAILSCALE_OAUTH_CLIENT`, `TAILSCALE_OAUTH_PASSWORD`.
- In `.env.example` or `.env` but not used in code: `ORIGIN` (the standard adapter-node variable), `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (leftovers).
- `.env.example` lists `DATABASE_URL`, `ORIGIN`, the better-auth names and the two admin names. It omits `WEBDAV_URL`, `WEBDAV_PASSWORD`, `TAILSCALE_OAUTH_CLIENT` and `TAILSCALE_OAUTH_PASSWORD`, which the code needs.
- `$env/static/private` is used for the WebDAV and Tailscale OAuth vars, so they are baked in at build time. `DATABASE_URL` and the admin credentials are read at runtime.

## 6. Conventions and patterns

- Identity is `locals.tailscaleIdentity?.login`. Every route calls `getAccessLevel` itself; there is no layout or route-group guard.
- Deny-by-redirect for pages (303 to `/cloud/no-access`), `fail` or `error` for actions and endpoints.
- Paths are normalized with `normalizePath`; folder names go through `validateFolderName` and `validateFolderPath`.
- Validators return `{ ok, ... }` unions. Policy checks (`assert*`) throw `Error` with user-presentable messages, and the admin actions convert them into `fail(400)` through `attempt()`.
- Dependency injection for testability: `visibleSiblings` takes `canSee`; `grantAccess` takes a `tx` executor.
- Idempotency and exactly-once: `createChunkTransfer` returns the existing entry, `claimFinalize` is a synchronous flag, `markDone` keeps a tombstone record for retried last chunks, and `approveFolderRequest` relies on a status-guarded UPDATE and `onConflictDoNothing`.
- Cleanup is opportunistic: stale transfers and sessions (30 min) are purged on each `upload/init` call, not by a timer.
- Style: tabs and single quotes via prettier, but some files are mixed (spaces in `webdav.ts`, `folder-admin`-adjacent code, `createFolder`). A `ponytail:` comment in the migration hints at a "minimal code" authoring convention.
- Tests use `bun test` and cover pure functions only.

## 7. Non-obvious behavior / gotchas

- **Hardcoded fallback identity (`src/hooks.server.ts`, around lines 64-69).** When the `Tailscale-User-Login` header is absent, the hook assigns a fixed identity (a GitHub-style login and a joke display name) instead of leaving `locals.tailscaleIdentity` undefined. There is no `dev` guard. Any header-less request is treated as that user, and the `if (!login)` guards elsewhere never fire. ADR 0001 warns about exactly this exposure model. It is unclear whether this is a dev convenience left in.
- **`isAdmin` allowlist is empty**, so the Admin bypass in `getAccessLevel` and `hasAccess` is unreachable. Real admin power comes only from the Basic-auth dashboard. CONTEXT.md defines "Admin" as an allowlist identity with edit everywhere; today nobody qualifies. `folderRequestState`'s admin exclusion has the same effect.
- **Basic-auth gate scope.** It matches `event.route.id`, which is only set for matched routes. Admin actions rely entirely on that hook. If `ADMIN_USERNAME` or `ADMIN_PASSWORD` is unset, the dashboard returns 401 for everyone.
- **`delete` and `rename` require only some access (view is enough).** They test `getAccessLevel` for truthiness, not `=== 'edit'`, whereas `deleteMany`, `createFolder` and the upload endpoints require `edit`. A view-only user (including via a General Grant on `/` or `/cloud`) can delete or rename through those two actions. For `rename`, only the source `path` is checked; the destination `newName` is unvalidated (could contain `/` or `..`). `returnPath` is an unvalidated redirect suffix, though it is placed in a same-origin `/cloud/files?path=` URL.
- **Grant precedence.** General Grants cover only their exact folder (a General Grant on `/` covers only `/`). Personal grants cover descendants with segment-aware matching. The longest folder path wins regardless of rank; rank breaks ties only at equal path length.
- **Query cost.** `getAccessLevel` runs about 3 queries per call, and the sibling filter and `deleteMany` fan out one call per path. No caching. `hasAccess` is unused by routes, and it ignores General Grants and ranks.
- **Upload access check** is on `destPath`, not the final file path, and requires `edit`. Since General Grants are view-only, only personal edit grants (or none for admins, given the empty allowlist) permit uploads.
- **Upload `transferId` is client-supplied and unsanitized.** `chunk-transfer.ts` does `join(ROOT, transferId)` for the chunk directory, and `markDone` and `cleanupStaleTransfers` run `rm -rf` on it. A crafted `transferId` containing `..` segments could point outside the tmp chunk root for any user with edit access to some folder. This looks like a real path-traversal risk (not exploited or tested). Also `totalChunks`, `size` and `filename` are trusted as sent. `resolveUploadPath` validates only at init; `finalizeFile` rebuilds `${dir}/${t.filename}` itself.
- **Transfer keyed only by `transferId`.** A later init with the same id but a different `destPath` or `filename` gets the old record back (non-done entries are returned as-is). The chunk endpoint re-checks access on the stored `destPath` but does not check that the caller is the one who initialized the transfer.
- **Finalize subtleties.**
  - `finalizeFile` clears `finalizing` on error so a retry can succeed, but the chunk files stay and a client-visible error is only an SSE `error` event (which closes that stream).
  - `markDone` runs only after a successful WebDAV write.
  - The SSE `complete` event fires only when `fileIndex === totalFiles - 1`. With several files finishing out of order it would fire at the wrong time or never; whether the client serializes files is unclear.
  - The PUT uses `overwrite: true`, so an upload silently replaces an existing file.
  - Parent directories are created only for nested filenames (`parentDir !== dir`).
  - `getFreshDiskSpace` is commented as "use before finalize" but nothing calls it.
- **`moveItem` details.** It uses a raw `fetch` `MOVE` with `Overwrite: F` and rewrites the `Destination` scheme from `https:` to `http:` ("Apache expects http:// internally"), which is deployment-specific. Paths are not URL-encoded (names with spaces, `#` or `?` may misbehave), unlike `cloud/file`, which uses `encodeURI`. A failed move throws, so the user sees a 500.
- **Uncaught WebDAV errors.** In `rename`, `delete`, `deleteMany` (`Promise.all`, so partial deletes are possible on failure) and `createFolder`, WebDAV errors are not caught and surface as 500s.
- **`cloud/files` `load`.** Any listing failure (missing path, path that is a file) returns the `error: true` shape rather than a 404. `path` is not normalized before use (only inside `getAccessLevel`).
- **Approval flow.** `approveFolderRequest` validates the admin-edited path, refuses Protected Roots, checks the request is pending and the Folder does not exist, creates the directory (recursive, idempotent), then does one transaction (folder insert, edit grant, status update). A race after `createDirectory` can leave an orphan directory (noted in its docblock). `requestedName` is only a suggestion; the admin supplies the real path. `denyFolderRequest` silently does nothing for a non-pending or unknown id. `idOf` uses `Number(...)` with no NaN check.
- **Disk-space module has import side effects** (a `setInterval` that is never unref'd or cleared), started at boot via the hook. `df -B1 --output` is GNU-specific, so it fails on macOS and Windows (503). The CORS wildcard lets any origin read the numbers; the comment justifies it for dev.
- **`cloud/+page.server.ts`** logs `WEBDAV_URL` to the server console on every request. Whether that URL embeds anything sensitive was not inspected.
- **Deployment.** `deploy.ps1` copies only `build/` and `package.json`, so the target host must install runtime dependencies and provide `.env` itself. `ORIGIN` must be set for adapter-node behind a proxy.

## 8. Open questions

- **ARCHITECTURE.md vs code.**
  - It says `better-auth` is still a devDependency with orphaned `lib/server/auth.ts` and `db/auth.schema.ts`. Neither file exists and `package.json` has no `better-auth` (ADR 0001 and the project memory agree it was dropped). Residual: `.env.example` still lists `BETTER_AUTH_SECRET` and the GitHub OAuth variables.
  - It says the admin dashboard, Folder Requests and Protected Root enforcement are "incoming work" (#4 to #9). All three exist in code now.
  - It and a `permissions.ts` comment reference a `/cloud/admin/permissions` UI; the actual admin UI is `/cloud/admin`. It also mentions an `auth:schema` script, which does not exist in `package.json`.
  - Still accurate: `ADMIN_LOGINS` is empty; `tailscale.ts` is not wired in; the access resolution rules match `permissions.ts`.
  - I did not audit all 252 lines against code.
- Is the hardcoded fallback identity in `hooks.server.ts` intentional for dev only? Deployed behaviour for header-less requests is unclear.
- Should `rename` and `delete` require `edit`? Intent is unclear.
- What is `folder.label` for? Nothing reads or writes it.
- How are General Grants created? The admin `grant` action requires a login, so the General Grants that CONTEXT.md says `/` and `/cloud` carry must be seeded by hand (SQL). No seed or migration creates them, and the seeding procedure is undocumented.
- Is the `ADMIN_LOGINS` allowlist meant to be revived, or replaced by the Basic-auth dashboard? CONTEXT.md still defines "Admin" via the allowlist while ADR 0002 splits dashboard access off it.
- Are `getAccessToken()` and `tailscale.ts` planned for a future online-status check? The build still requires `TAILSCALE_OAUTH_CLIENT` and `TAILSCALE_OAUTH_PASSWORD` through `$env/static/private`.
- Unused in the slice: `assemble`, `readFile`, `hasAccess`, `getUploadSession`, `getFreshDiskSpace`, `listGeneralViewOnlyFolders` outside `permissions.ts`. Client code was only partially checked for importers.
- Does the client serialize file uploads? The `complete` SSE event depends on the last-indexed file finishing last.
- The WebDAV server type and user setup are undocumented. The username `homelab` is hard-coded in five places, and the `http:` rewrite suggests Apache mod_dav behind TLS termination.
- `deploy.ps1` targets a `personal-site` directory, while the package is `zt` and the GitHub repo is `website`. Naming history is unclear.
