# Storage (WebDAV)

**Purpose:** all file contents and metadata live on a WebDAV server; this app is a UI/API layer. Postgres holds none of it.

## Files

- [webdav-config.ts](../../src/lib/server/webdav-config.ts) - server-only WebDAV URL, password and constant username.
- [webdav.ts](../../src/lib/webdav.ts) - `getClient`, `listDirectory`, `readFile`, `readFileStream(..., signal)`, `writeFileStream(..., onProgress?, overwrite?, idleTimeout?)`, `deleteItem`, `encodePath`, `moveItem`, `createDirectory`, `exists`. Every function takes `(url, username, password, ...)` explicitly.
- [cloud/file/+server.ts](../../src/routes/cloud/file/+server.ts) - streaming download proxy.
- [download.ts](../../src/lib/server/download.ts) (+ [test](../../src/lib/server/download.test.ts)) - `prepareDownload(paths, storage, canView)`: a download (name, stream) or a refusal naming the selected items.
- [bulk-delete.ts](../../src/lib/server/bulk-delete.ts) (+ [test](../../src/lib/server/bulk-delete.test.ts)) - `deleteManyItems(paths, isDirectory, del)`: deletes through an injected `del` with `Promise.allSettled`, returns the basenames that failed.
- [files/download/+server.ts](../../src/routes/cloud/files/download/+server.ts) - POST endpoint around it.
- [cabinet-access.ts](../../src/lib/server/cabinet-access.ts) - `list`, the listing all file pages, search and counts use.
- [cloud/files/+page.server.ts](../../src/routes/cloud/files/+page.server.ts) - rename, move, delete, createFolder.

## Behavior

- `moveItem` uses a raw `fetch` with `MOVE` and `Overwrite: F`, and rewrites the Destination scheme to `http:` (comment: Apache expects http internally). Both the request path and the Destination path go through `encodePath` (`encodeURIComponent` per segment).
- Files-page actions never let a WebDAV error 500: `rename` and `delete` return `fail(502)` with an inline message, `createFolder` wraps both its `exists` check and `createDirectory` the same way (the modal shows it as its server error). `deleteMany` deletes through `deleteManyItems`, so one failing item never loses the successful deletes; it answers `{ success: false, message: 'deleted N of M; failed: …' }`, which the page shows in red and whose success shape still refreshes the listing.
- `move` takes `path`/`isDirectory` pairs and `dest`. It needs edit on every item and on `dest`, and refuses the whole batch before moving anything if one check fails, if an item would go into itself, if two items share a name (they move at the same time, so one could replace the other), or if a folder holds a personal view-only grant (grants go by path, so moving would lift it). Storage failures are per item, reported like `deleteMany`. Nothing is overwritten: storage answers 412, which `moveItem` exposes as `status` on its error.
- `writeFileStream` can report bytes written via a pass-through stream. `overwrite` defaults to true; false sends `If-None-Match: *` and returns false on storage's 412 instead of replacing an existing file. It aborts and rejects after 10 minutes without progress (`idleTimeout`), so a hung write releases the finalize claim.
- `listDirectory` and `createDirectory` time out after 60 seconds.
- Download proxy: needs any access; forwards `Range`, `If-None-Match`, `If-Modified-Since`; passes through 200/206/304; upstream 404 gives 404, other failures 502; sets inline disposition and `Cache-Control: private, max-age=300`; uses `encodePath` on the path.
- Selection download: rejects traversal paths first (`isSafePath` plus encoded forms), then checks access on every entry (8 at a time) before any byte is sent; one inaccessible entry refuses everything. The items may come from several directories; names in the zip start below the deepest one they share. Item types come from their parents' listings. One file is sent as is, anything else as an uncompressed zip streamed by `client-zip` (a dev dependency, so the build bundles it). The stream opens storage on first read, errors if a read fails, and aborts the read on cancel.
- Config: `WEBDAV_URL`, `WEBDAV_PASSWORD` (build-time) and the constant username live in [webdav-config.ts](../../src/lib/server/webdav-config.ts), imported by every server module that talks to storage.

## Gotchas

- The `webdav` library turns a double backslash and its `__PATH_SEPARATOR_*` placeholders into separators. Paths must pass `isSafePath` (via `getAccessLevel`) before reaching it.
- A folder that cannot be listed loads as `contents: { error: true }`, not a 404.
