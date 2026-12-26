# Upload pipeline

**Purpose:** resumable chunked upload with live save progress over SSE. Flow summary: [architecture.md](../architecture.md).

## Files

Server:
- [init](../../src/routes/cloud/files/upload/init/+server.ts) (POST), [chunk](../../src/routes/cloud/files/upload/chunk/+server.ts) (PUT), [upload-progress](../../src/routes/cloud/files/upload-progress/+server.ts) (GET, SSE)
- [chunk-transfer.ts](../../src/lib/server/chunk-transfer.ts), [finalize-upload.ts](../../src/lib/server/finalize-upload.ts), [upload-state.ts](../../src/lib/server/upload-state.ts), [safe-path.ts](../../src/lib/server/safe-path.ts)

Client and shared:
- [upload-constants.ts](../../src/lib/upload-constants.ts) - `CHUNK_SIZE` (5 MiB, "keep server in sync"), `computeTransferId`, `totalChunks`.
- [upload.svelte.ts](../../src/routes/cloud/files/upload.svelte.ts) - `UploadManager` class and `uploads`, the one queue for the site, so an upload carries on while moving between pages.

## Interfaces

- Init body: `uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles`. Response `{ received[], done }`. 400 invalid `transferId` (hex, 8 to 64 chars) or path; 403 unless `edit` on `destPath`; 409 if the `transferId` belongs to another dest or filename. Other fields unvalidated.
- Chunk query: `transferId, uploadId, index, fileIndex, totalFiles`; body raw bytes. 400 / 404 / 403 as appropriate; 200 `{ index, finalized }`.
- SSE events: `saving {filename, written, total}`, `complete`, `error {message}`. Replays history then streams live; closes on complete or error. No auth on the session id.

## Behavior

- Two ids: `uploadId` (SSE only; the client uses one per file, with `totalFiles` 1, so it learns about each file) and `transferId` (per file, deterministic so re-uploads resume).
- Chunks are never assembled into one file; they stream in order to WebDAV (`assemble` is unused).
- `claimFinalize` is a synchronous flag giving exactly-once finalize. `finalizeFile` reports failures via SSE (no throw) and releases the claim so a retry can work. `markDone` keeps a tombstone so a retried last chunk gets `finalized: true`.
- `resolveUploadPath` rejects filenames with empty, `.` or `..` segments or raw separators, and blocks escape from `destPath`; subpaths are allowed for folder uploads.
- Client: files one after another, each waiting, sending, saving, done or failed. A failure stays listed with Retry and does not hold up the rest. Stop drops what is not saved; choosing the same file again resumes from the chunks the server still has. Sequential chunks, 3 attempts with 500 ms x attempt backoff, pause via AbortController (abort not counted as failure), speed EMA 0.7/0.3. It must close the EventSource on `complete`/`error`, or the native reconnect replays history. `uploadId` uses `crypto.randomUUID` with a Math.random fallback for plain-http origins.

## Gotchas

- `complete` fires only for `fileIndex === totalFiles - 1`; a client that batches files must finish them in order.
- Uploads overwrite existing files silently.
- Risks (transfer collision, unauthenticated SSE, unbounded event log, listener leak): [open-questions.md](../open-questions.md).
