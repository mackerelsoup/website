# Open questions, risks, contradictions

## Suspected bugs and risks

| Item | Detail | Paths |
|---|---|---|
| Hardcoded fallback identity | With no `Tailscale-User-Login` header the hook assigns a fixed identity (no dev guard), so header-less requests act as that user and `!login` guards never fire. Whether dev-only is unclear. ADR 0001 warns about this exposure. | [hooks.server.ts](../src/hooks.server.ts) |
| Init body unvalidated | `size`, `totalChunks` trusted. `transferId` and `filename` are validated. | [init](../src/routes/cloud/files/upload/init/+server.ts), [finalize-upload.ts](../src/lib/server/finalize-upload.ts) |
| Transfer hijack/collision | Keyed only by `transferId`. Init now answers 409 for a different dest/filename; chunk endpoint still does not check the caller initialized it (it does require `edit` on the stored dest). Two concurrent first inits of one id can both pass, the later record winning and sharing the chunk dir. | [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| Rename within a granted root | Renaming the Folder a Grant sits on needs `edit` on it only, not on its parent, so the new name lands outside the Grant (which keeps the old path). | [+page.server.ts](../src/routes/cloud/files/+page.server.ts) |
| `returnPath` unvalidated | Only used in the redirect back to the listing, which checks access again. | [+page.server.ts](../src/routes/cloud/files/+page.server.ts) |
| Unauthenticated SSE | Any caller with an `uploadId` reads the session; sessions are created for any id; no `cancel` hook (listener leak); event log unbounded. | [upload-progress](../src/routes/cloud/files/upload-progress/+server.ts), [upload-state.ts](../src/lib/server/upload-state.ts) |
| `complete` event semantics | Fires only when `fileIndex === totalFiles - 1`; out-of-order finishes could misfire or never fire. Whether the client serializes files is unclear. | [finalize-upload.ts](../src/lib/server/finalize-upload.ts), [upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts) |
| `finalized: true` is optimistic | Set before the write ends and errors only surface via SSE. Uploads overwrite silently. | [chunk](../src/routes/cloud/files/upload/chunk/+server.ts) |
| Uncaught WebDAV errors | rename, delete, deleteMany (partial deletes via `Promise.all`), createFolder give 500s. | [+page.server.ts](../src/routes/cloud/files/+page.server.ts) |
| Hardcoded DiskGauge URL | Absolute tailnet URL (host not reproduced here) instead of a relative path; Header hardcodes "zt@homelab". Ties the widget to one deployment. | [DiskGauge.svelte](../src/routes/cloud/files/components/DiskGauge.svelte), [Header.svelte](../src/routes/cloud/files/components/Header.svelte) |
| Disk endpoint | CORS `*`; access check not confirmed from notes. | [+server.ts](../src/routes/cloud/api/disk-space/+server.ts) |
| WebDAV URL logged | Logged on every `/cloud` load; sensitivity not inspected. | [+page.server.ts](../src/routes/cloud/+page.server.ts) |
| Duplicate General Grants | Unique `(folder_id, tailscale_login)` does not stop duplicates with NULL login. | [schema.ts](../src/lib/server/db/schema.ts) |
| `access` is free text | No check constraint; unknown values rank 0. | [schema.ts](../src/lib/server/db/schema.ts), [permissions.ts](../src/lib/server/permissions.ts) |
| Admin ids | `idOf` uses `Number()` without NaN check; `denyFolderRequest` silently no-ops. | [+page.server.ts](../src/routes/cloud/admin/+page.server.ts), [folder-admin.ts](../src/lib/server/folder-admin.ts) |
| Orphan directory | Race after `createDirectory` in approve can leave an orphan WebDAV dir (noted in docblock). | [folder-admin.ts](../src/lib/server/folder-admin.ts) |
| Inverted j/k | j is up, k is down, consistently in code, help and hints; intent unclear (vim is the reverse). | [+page.svelte](../src/routes/cloud/files/+page.svelte), [HelpOverlay.svelte](../src/routes/cloud/files/components/HelpOverlay.svelte), [StatusBar.svelte](../src/routes/cloud/files/components/StatusBar.svelte) |
| Download check outlives a cancel | SvelteKit does not abort `request.signal` once a POST body has been read, so closing the tab during the access check lets the directory walk finish. File reads do stop. | [download/+server.ts](../src/routes/cloud/files/download/+server.ts) |
| Select-all vs size | `a` selects visible rows; `selectedBytes` sums all files. `p` has no edit check; no cancel upload; concurrent starts unguarded. | [+page.svelte](../src/routes/cloud/files/+page.svelte) |
| SSR mismatch | no-access uses `typeof window` in the template. | [+page.svelte](../src/routes/cloud/no-access/+page.svelte) |
| `df` import side effect | Interval never cleared; GNU-only. | [disk-space.ts](../src/lib/server/disk-space.ts) |

## Resolved (path security fixes, 2026-12-04)

| Was | Now |
|---|---|
| View-only users could rename and delete | Both need `edit` and refuse Protected Roots (`canModify`) |
| Rename destination unvalidated, `moveItem` not URL-encoded | `isValidItemName`; `encodePath` per segment |
| Unsanitized `transferId` could escape the chunk root | `isValidTransferId` (hex only) |
| `..` in a path could pass the Grant prefix match | `isSafePath` in `getAccessLevel` |
| webdav library turned `\\` and its placeholders into separators after the checks | `hasRawSeparator` rejects them, including a placeholder completed across a `/` |

## Admin and grants

- `ADMIN_LOGINS` is empty, so the Admin bypass is unreachable; CONTEXT.md still defines Admin via the allowlist while ADR 0002 splits dashboard access off it. Revive or replace? Unclear. ([permissions.ts](../src/lib/server/permissions.ts), [CONTEXT.md](../CONTEXT.md))
- General Grants cannot be created through the dashboard (`login` required), yet CONTEXT.md says `/` and `/cloud` carry them. Seeding procedure undocumented. ([+page.server.ts](../src/routes/cloud/admin/+page.server.ts))
- `folder.label` is read and written by nothing. ([schema.ts](../src/lib/server/db/schema.ts))

## Dead code and unused exports

`hasAccess`, `assemble`, `readFile`, `getUploadSession`, `getFreshDiskSpace`, `getAccessToken()` (commented call, but its env imports remain), [tailscale.ts](../src/lib/tailscale.ts), [index.ts](../src/lib/index.ts) (placeholder), empty favicon.svg, root [+page.svelte](../src/routes/+page.svelte) starter page. Whether `unplugin-icons` and Tailwind are really used is unclear (no icon imports found; Tailwind utilities only in Offline.svelte). Client importers were only partly checked.

## Contradictions with ARCHITECTURE.md (trusting code/raw notes)

- Says `better-auth` is a devDependency with orphaned `auth.ts` and `db/auth.schema.ts`; neither file exists and `package.json` has no `better-auth` (ADR 0001 agrees it was dropped).
- Says the admin dashboard, Folder Requests, Protected Root enforcement are incoming work (#4 to #9); all exist in code.
- Says `folder_permission` and `folder` are the only tables; `folder_request` also exists.
- Mentions a `/cloud/admin/permissions` UI (also in a permissions.ts comment) and an `auth:schema` script; the UI is `/cloud/admin` and the script does not exist.
- Says rename/delete redirect to no-access on failure: verified, both call `denyRedirect` in [+page.server.ts](../src/routes/cloud/files/+page.server.ts).
- Still accurate: empty `ADMIN_LOGINS`, `tailscale.ts` unwired, resolution rules, hardcoded DiskGauge URL, unconditional fallback identity (issue #2).
- ARCHITECTURE.md was not audited line by line.

## Config and docs

- [.env.example](../.env.example) is stale: lists `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_*`; omits `WEBDAV_URL`, `WEBDAV_PASSWORD`, `TAILSCALE_OAUTH_*`.
- `GRAPHIFY_OUT=context/graphify-out` is set in `.claude/settings.json` (Claude Code sessions) and exported at the top of the graphify `post-commit` hook in `.git/hooks/`. Shells outside both must set it themselves, or graphify writes to `./graphify-out`. Only the `post-commit` hook is kept, so the graph rebuilds on commits but not on checkout, merge or rebase. Re-running `graphify hook install` will drop the hook export and restore the other hooks. The global graphify skill (`/graphify` full rebuild) hardcodes `graphify-out/` paths and ignores the var.
- WebDAV username `homelab` is hardcoded in six places: [files/download/+server.ts](../src/routes/cloud/files/download/+server.ts), [finalize-upload.ts](../src/lib/server/finalize-upload.ts), [folder-admin.ts](../src/lib/server/folder-admin.ts), [cloud/+page.server.ts](../src/routes/cloud/+page.server.ts), [files/+page.server.ts](../src/routes/cloud/files/+page.server.ts), [file/+server.ts](../src/routes/cloud/file/+server.ts). Server type undocumented.
- [deploy.ps1](../deploy.ps1) targets a `personal-site` directory while the package is `zt` and the repo is `website`; naming history unclear. It does not install dependencies, copy `.env` or restart.
- Stale comment in [upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts) `start()` ("this comment needs to be updated").
- Mixed indentation and merged CSS declarations in the uncommitted files page; mixed tab/space style elsewhere.
- Design mockups reference a `support.js` not checked.
- Unclear: intent for the root `/` placeholder; concurrent uploads and cancel; `getAccessLevel` query cost (about 3 queries per call, uncached).
