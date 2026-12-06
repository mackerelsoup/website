# Upload pipeline

**Purpose:** resumable chunked upload with live save progress over SSE. Flow summary: [architecture.md](../architecture.md).

## Files

Server:
- [init](../../src/routes/cloud/files/upload/init/+server.ts) (POST), [check](../../src/routes/cloud/files/upload/check/+server.ts) (POST, batch pre-check), [chunk](../../src/routes/cloud/files/upload/chunk/+server.ts) (PUT), [upload-progress](../../src/routes/cloud/files/upload-progress/+server.ts) (GET, SSE)
- [chunk-transfer.ts](../../src/lib/server/chunk-transfer.ts), [finalize-upload.ts](../../src/lib/server/finalize-upload.ts), [upload-state.ts](../../src/lib/server/upload-state.ts), [safe-path.ts](../../src/lib/server/safe-path.ts)

Client and shared:
- [upload-constants.ts](../../src/lib/upload-constants.ts) - `CHUNK_SIZE` (5 MiB, "keep server in sync"), `computeTransferId`, `totalChunks`.
- [upload-conflicts.ts](../../src/lib/upload-conflicts.ts) (+ [test](../../src/lib/upload-conflicts.test.ts)) - pure conflict helpers: `renameCandidate` (`name (n).ext`) and `keepBothRenames`.
- [upload.svelte.ts](../../src/routes/cloud/files/upload.svelte.ts) - `UploadManager` class.

## Interfaces

- Check body: `destPath, filenames[]`. Response `{ existing[] }` (the subset that exists in destPath). 400 invalid body/path; 403 unless `edit` on `destPath`. Read-only.
- Init body: `uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles, overwrite?`. Response `{ received[], done }`. 400 invalid `transferId` (hex, 8 to 64 chars) or path; 403 unless `edit` on `destPath`; 409 if the `transferId` belongs to another dest or filename, or if the target exists and `overwrite` is not exactly `true`. Other fields unvalidated.
- Chunk query: `transferId, uploadId, index, fileIndex, totalFiles`; body raw bytes. 400 / 404 / 403 as appropriate; 200 `{ index, finalized }`.
- SSE events: `saving {filename, written, total}`, `complete`, `error {message}`. Replays history then streams live; closes on complete or error. No auth on the session id.

## Behavior

- Two ids: `uploadId` (batch, SSE only) and `transferId` (per file, deterministic so re-uploads resume).
- Overwrite is opt-in. Before sending anything the client runs one `check` per batch; with clashes the user is asked once (`conflict` phase in the `UploadManager`, prompt in `UploadBlock`): **overwrite** re-sends every file with init `overwrite: true`, **skip** drops the clashing files (fileIndex/totalFiles are renumbered to the remaining plan so `complete` still fires on the last sent file), **keep both** renames each clashing target to `name (1).ext`, incrementing until free (`keepBothRenames`: avoids other batch targets and re-probes proposals, so a leftover 'a (1).txt' bumps to 'a (2).txt'; folder uploads rename inside their relative subpath). No clash, no prompt.
- The server enforces the choice at both write gates: init 409s an existing target without `overwrite === true`, and `finalizeFile` re-checks existence right before the PUT (an SSE `error` instead of a write), so a request without the explicit flag never replaces a file.
- Chunks are never assembled into one file; they stream in order to WebDAV (`assemble` is unused).
- `claimFinalize` is a synchronous flag giving exactly-once finalize. `finalizeFile` reports failures via SSE (no throw) and releases the claim so a retry can work. `markDone` keeps a tombstone so a retried last chunk gets `finalized: true`.
- `resolveUploadPath` rejects filenames with empty, `.` or `..` segments or raw separators, and blocks escape from `destPath`; subpaths are allowed for folder uploads (and are what the check endpoint validates per name).
- Client: sequential chunks, 3 attempts with 500 ms x attempt backoff, pause via AbortController (abort not counted as failure), speed EMA 0.7/0.3. It must close the EventSource on `complete`/`error`, or the native reconnect replays history. `uploadId` uses `crypto.randomUUID` with a Math.random fallback for plain-http origins.

## Gotchas

- `complete` fires only for `fileIndex === totalFiles - 1`; relies on the client finishing files in order (skip renumbers them).
- Overwrite requires the explicit choice end to end; a race between check and finalize surfaces as an SSE error, not a silent replace.
- Risks (transfer collision, unauthenticated SSE, unbounded event log, listener leak): [open-questions.md](../open-questions.md).
