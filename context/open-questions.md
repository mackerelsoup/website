# Open questions, risks, contradictions

Reviewed with the owner 2026-12-05: every item below now has a decision in [decisions.md](decisions.md) and, where work is needed, a GitHub issue (#22 to #35). Inverted j/k is intentional.

## Suspected bugs and risks

| Item | Detail | Paths |
|---|---|---|
| Hardcoded fallback identity | With no `Tailscale-User-Login` header the hook assigns a fixed identity (no dev guard), so header-less requests act as that user and `!login` guards never fire. Decided 2026-12-05: dev-only; not done yet. ADR 0001 warns about this exposure. | [hooks.server.ts](../src/hooks.server.ts) |
| Init body unvalidated | `size`, `totalChunks` trusted. `transferId` and `filename` are validated. | [init](../src/routes/cloud/files/upload/init/+server.ts), [finalize-upload.ts](../src/lib/server/finalize-upload.ts) |
| Transfer hijack/collision | Keyed only by `transferId`. Init now answers 409 for a different dest/filename; chunk endpoint still does not check the caller initialized it (it does require `edit` on the stored dest). Two concurrent first inits of one id can both pass, the later record winning and sharing the chunk dir. | [chunk-transfer.ts](../src/lib/server/chunk-transfer.ts) |
| Rename within a granted root | Renaming the Folder a Grant sits on needs `edit` on it only, not on its parent, so the new name lands outside the Grant (which keeps the old path). | [+page.server.ts](../src/routes/cloud/files/+page.server.ts) |
| `returnPath` unvalidated | Only used in the redirect back to the listing, which checks access again. | [+page.server.ts](../src/routes/cloud/files/+page.server.ts) |
| Unauthenticated SSE | Any caller with an `uploadId` reads the session; sessions are created for any id; event log unbounded. Cancel now ends the session (closing live streams), but a vanished client's listener is still never removed. | [upload-progress](../src/routes/cloud/files/upload-progress/+server.ts), [upload-state.ts](../src/lib/server/upload-state.ts), [cancel](../src/routes/cloud/files/upload/cancel/+server.ts) |
| `complete` event semantics | Fires only when `fileIndex === totalFiles - 1`; out-of-order finishes could misfire or never fire. Whether the client serializes files is unclear. | [finalize-upload.ts](../src/lib/server/finalize-upload.ts), [upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts) |
| `finalized: true` is optimistic | Set before the write ends and errors only surface via SSE. Uploads overwrite silently. | [chunk](../src/routes/cloud/files/upload/chunk/+server.ts) |
| Hardcoded DiskGauge URL | Absolute tailnet URL (host not reproduced here) instead of a relative path; Header hardcodes "zt@homelab". Ties the widget to one deployment. | [DiskGauge.svelte](../src/routes/cloud/files/components/DiskGauge.svelte), [Header.svelte](../src/routes/cloud/files/components/Header.svelte) |
| Disk endpoint | CORS `*`; access check not confirmed from notes. | [+server.ts](../src/routes/cloud/api/disk-space/+server.ts) |
| WebDAV URL logged | Logged on every `/cloud` load; sensitivity not inspected. | [+page.server.ts](../src/routes/cloud/+page.server.ts) |
| Duplicate General Grants | Unique `(folder_id, tailscale_login)` does not stop duplicates with NULL login. | [schema.ts](../src/lib/server/db/schema.ts) |
| `access` is free text | No check constraint; unknown values rank 0. | [schema.ts](../src/lib/server/db/schema.ts), [permissions.ts](../src/lib/server/permissions.ts) |
| Admin ids | `idOf` uses `Number()` without NaN check; `denyFolderRequest` silently no-ops. | [+page.server.ts](../src/routes/cloud/admin/+page.server.ts), [folder-admin.ts](../src/lib/server/folder-admin.ts) |
| Orphan directory | Race after `createDirectory` in approve can leave an orphan WebDAV dir (noted in docblock). | [folder-admin.ts](../src/lib/server/folder-admin.ts) |
| Inverted j/k | j is up, k is down, consistently in code, help and hints; intent unclear (vim is the reverse). | [+page.svelte](../src/routes/cloud/files/+page.svelte), [HelpOverlay.svelte](../src/routes/cloud/files/components/HelpOverlay.svelte), [StatusBar.svelte](../src/routes/cloud/files/components/StatusBar.svelte) |
| Download check outlives a cancel | SvelteKit does not abort `request.signal` once a POST body has been read, so closing the tab during the access check lets the directory walk finish. File reads do stop. | [download/+server.ts](../src/routes/cloud/files/download/+server.ts) |
| Select-all vs size | `a` selects visible rows; `selectedBytes` sums all files. `p` and `c` have no edit check (the local user started the upload). | [+page.svelte](../src/routes/cloud/files/+page.svelte) |
| `df` GNU-only | `df -B1 --output` fails on macOS/Windows (503). Interval is now `unref()`'d. | [disk-space.ts](../src/lib/server/disk-space.ts) |

## Resolved (path security fixes, 2026-12-04)

| Was | Now |
|---|---|
| View-only users could rename and delete | Both need `edit` and refuse Protected Roots (`canModify`) |
| Rename destination unvalidated, `moveItem` not URL-encoded | `isValidItemName`; `encodePath` per segment |
| Unsanitized `transferId` could escape the chunk root | `isValidTransferId` (hex only) |
| `..` in a path could pass the Grant prefix match | `isSafePath` in `getAccessLevel` |
| webdav library turned `\\` and its placeholders into separators after the checks | `hasRawSeparator` rejects them, including a placeholder completed across a `/` |

## Resolved (file browser actions, issue #29, 2026-12-06)

| Was | Now |
|---|---|
| Uncaught WebDAV errors: rename, delete, deleteMany, createFolder gave 500s | All four catch storage errors and report inline (`fail(502)` messages; createFolder via the modal's server error) |
| `deleteMany` used `Promise.all`, so one failure left partial deletes unreported | `deleteManyItems` (`Promise.allSettled`) keeps the successful deletes and reports the failed basenames in a red inline notice |

## Admin and grants

- `ADMIN_LOGINS`: decided 2026-12-05 to remove it and `isAdmin()` (see [decisions.md](decisions.md)); not done yet. CONTEXT.md's "Admin" definition must change with it. ([permissions.ts](../src/lib/server/permissions.ts), [CONTEXT.md](../CONTEXT.md))
- General Grants cannot be created through the dashboard (`login` required), yet CONTEXT.md says `/` and `/cloud` carry them. Seeding procedure undocumented. ([+page.server.ts](../src/routes/cloud/admin/+page.server.ts))
- `folder.label` is read and written by nothing. ([schema.ts](../src/lib/server/db/schema.ts))

## Dead code and unused exports

Removed 2026-12-05: `hasAccess`, `assemble`, `webdav.readFile`, `getUploadSession`, `getFreshDiskSpace`, `src/lib/index.ts`, `unplugin-icons` + `@iconify/json`, the Tailscale OAuth helper, ARCHITECTURE.md. Tailwind is used (`layout.css`, Offline.svelte). favicon.svg is not empty and is used.

## Config and docs

- `GRAPHIFY_OUT=context/graphify-out` is set in `.claude/settings.json` (Claude Code sessions). Other shells must set it themselves, or graphify writes to `./graphify-out`. No git hooks: the graph is rebuilt only by running `graphify update .` explicitly (removed the post-commit hook 2026-12-05). Do not run `graphify hook install`, which would add hooks back. The global graphify skill (`/graphify` full rebuild) hardcodes `graphify-out/` paths and ignores the var.
- WebDAV username `homelab` is hardcoded in six places: [files/download/+server.ts](../src/routes/cloud/files/download/+server.ts), [finalize-upload.ts](../src/lib/server/finalize-upload.ts), [folder-admin.ts](../src/lib/server/folder-admin.ts), [cloud/+page.server.ts](../src/routes/cloud/+page.server.ts), [files/+page.server.ts](../src/routes/cloud/files/+page.server.ts), [file/+server.ts](../src/routes/cloud/file/+server.ts). Server type undocumented.
- [deploy.ps1](../deploy.ps1) targets a `personal-site` directory while the package is `zt` and the repo is `website`; naming history unclear. It does not install dependencies, copy `.env` or restart.
- Mixed indentation and merged CSS declarations in the uncommitted files page; mixed tab/space style elsewhere.

## Resolved (upload cancel and single-upload guard, issue #27, 2026-12-06)

| Was | Now |
|---|---|
| No cancel upload | `c` key and UploadBlock button; aborts fetches (init included), closes the EventSource, POSTs `/cloud/files/upload/cancel` which tombstones the batch (late inits refuse), deletes the batch's chunk dirs (skipping transfers already finalizing/done) and ends the SSE session |
| Concurrent upload starts unguarded | `UploadManager.start` refuses unless `idle`/`error`; `u`, `U`, toolbar buttons and drop are blocked with a hint while an upload runs |
| Unclear: concurrent uploads and cancel | Settled by issue #27: one upload at a time; cancel as above; per-run cancellation state so a restart cannot revive a cancelled run |
