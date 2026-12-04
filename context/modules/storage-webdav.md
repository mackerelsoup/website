# Storage (WebDAV)

**Purpose:** all file contents and metadata live on a WebDAV server; this app is a UI/API layer. Postgres holds none of it.

## Files

- [webdav.ts](../../src/lib/webdav.ts) - `getClient`, `listDirectory`, `readFile`, `writeFileStream(..., onProgress?)`, `deleteItem`, `encodePath`, `moveItem`, `createDirectory`, `exists`. Every function takes `(url, username, password, ...)` explicitly.
- [cloud/file/+server.ts](../../src/routes/cloud/file/+server.ts) - streaming download proxy.
- [cloud/+page.server.ts](../../src/routes/cloud/+page.server.ts) - health check via `exists('/')`.
- [cloud/files/+page.server.ts](../../src/routes/cloud/files/+page.server.ts) - listing, rename, delete, createFolder.

## Behavior

- `moveItem` uses a raw `fetch` with `MOVE` and `Overwrite: F`, and rewrites the Destination scheme to `http:` (comment: Apache expects http internally). Both the request path and the Destination path go through `encodePath` (`encodeURIComponent` per segment).
- `writeFileStream` can report bytes written via a pass-through stream.
- Download proxy: needs any access; forwards `Range`, `If-None-Match`, `If-Modified-Since`; passes through 200/206/304; upstream 404 gives 404, other failures 502; sets inline disposition and `Cache-Control: private, max-age=300`; uses `encodePath` on the path.
- Config: `WEBDAV_URL`, `WEBDAV_PASSWORD` (build-time). The username `homelab` is a constant duplicated in several files (see [open-questions.md](../open-questions.md)).

## Gotchas

- The `webdav` library turns a double backslash and its `__PATH_SEPARATOR_*` placeholders into separators. Paths must pass `isSafePath` (via `getAccessLevel`) before reaching it.
- WebDAV errors in rename, delete, deleteMany and createFolder are uncaught (500); `deleteMany` uses `Promise.all`, so partial deletes are possible.
- A listing failure in `/cloud/files` load returns an `error: true` shape, not a 404.
- `cloud/+page.server.ts` logs the WebDAV URL on every load.
