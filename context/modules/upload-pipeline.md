# Upload pipeline

**Purpose:** resumable chunked upload with live save progress over SSE. Flow summary: [architecture.md](../architecture.md).

## Files

Server:
- [init](../../src/routes/cloud/files/upload/init/+server.ts) (POST), [chunk](../../src/routes/cloud/files/upload/chunk/+server.ts) (PUT), [cancel](../../src/routes/cloud/files/upload/cancel/+server.ts) (POST), [upload-progress](../../src/routes/cloud/files/upload-progress/+server.ts) (GET, SSE)
- [chunk-transfer.ts](../../src/lib/server/chunk-transfer.ts), [finalize-upload.ts](../../src/lib/server/finalize-upload.ts), [upload-state.ts](../../src/lib/server/upload-state.ts), [safe-path.ts](../../src/lib/server/safe-path.ts)

Client and shared:
- [upload-constants.ts](../../src/lib/upload-constants.ts) - `CHUNK_SIZE` (5 MiB, "keep server in sync"), `computeTransferId`, `totalChunks`.
- [upload.svelte.ts](../../src/routes/cloud/files/upload.svelte.ts) - `UploadManager` class.

## Interfaces

- Init body: `uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles`. Response `{ received[], done }`. 400 invalid `transferId` (hex, 8 to 64 chars) or path; 403 unless `edit` on `destPath`; 409 if the `transferId` belongs to another dest or filename. Other fields unvalidated.
- Chunk query: `transferId, uploadId, index, fileIndex, totalFiles`; body raw bytes. 400 / 404 / 403 as appropriate; 200 `{ index, finalized }`.
- Cancel body: `{ uploadId }`. Deletes every still-receiving transfer of that batch (record + chunk dir; per-transfer `edit` check on the stored `destPath`, transfers already `finalizing` or `done` are skipped), then emits `{ type: 'error', message: 'upload cancelled' }` on the SSE session and deletes the session (closes live streams, drops listeners). 400 for a non-string/empty id; otherwise 200 `{ cancelled }` (0 when the batch is unknown) — idempotent.
- SSE events: `saving {filename, written, total}`, `complete`, `error {message}`. Replays history then streams live; closes on complete or error. No auth on the session id.

## Behavior

- Two ids: `uploadId` (batch, SSE and cancel) and `transferId` (per file, deterministic so re-uploads resume). Each transfer records its `uploadId`; a matching re-init (same dest and filename, e.g. after a page refresh) re-points it to the new batch so a cancel of that batch reaches it.
- One upload at a time: `UploadManager.start` refuses while `phase` is anything but `idle`/`error`, and the page guards `u`, `U`, the toolbar buttons and drop with a hint. The browser has no drop-upload handler, so "drop disabled" means the default drop navigation is prevented during an upload.
- Cancel (`UploadManager.cancel`, key/button): sets a `stopped` flag, aborts the AbortController (re-arming it), closes the EventSource, resolves a pending pause wait and returns to `idle`, then POSTs cancel fire-and-forget. The `run` loop re-checks `stopped` around every await, so an abort never surfaces as a chunk error and nothing is sent after cancel. Cancel during `saving` only disconnects: the WebDAV write finishes (or fails) on its own and `markDone` cleans the dir; the transfer is skipped because it is `finalizing`. A cancelled upload restarts from scratch: the endpoint deleted the record and dir, so re-init reports no received chunks.
- Chunks are never assembled into one file; they stream in order to WebDAV (`assemble` is unused).
- `claimFinalize` is a synchronous flag giving exactly-once finalize. `finalizeFile` reports failures via SSE (no throw) and releases the claim so a retry can work. `markDone` keeps a tombstone so a retried last chunk gets `finalized: true`.
- `resolveUploadPath` rejects filenames with empty, `.` or `..` segments or raw separators, and blocks escape from `destPath`; subpaths are allowed for folder uploads.
- Client: sequential chunks, 3 attempts with 500 ms x attempt backoff, pause via AbortController (abort not counted as failure), speed EMA 0.7/0.3. It must close the EventSource on `complete`/`error`, or the native reconnect replays history. `uploadId` uses `crypto.randomUUID` with a Math.random fallback for plain-http origins.

## Gotchas

- `complete` fires only for `fileIndex === totalFiles - 1`; relies on the client finishing files in order.
- Uploads overwrite existing files silently.
- Risks (transfer collision, unauthenticated SSE, unbounded event log, listener leak): [open-questions.md](../open-questions.md).
