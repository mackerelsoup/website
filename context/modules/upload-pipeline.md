# Upload pipeline

**Purpose:** resumable chunked upload with live save progress over SSE. Flow summary: [architecture.md](../architecture.md).

## Files

Server:
- [init](../../src/routes/cloud/files/upload/init/+server.ts) (POST), [check](../../src/routes/cloud/files/upload/check/+server.ts) (POST, existing-name pre-check), [chunk](../../src/routes/cloud/files/upload/chunk/+server.ts) (PUT), [upload-progress](../../src/routes/cloud/files/upload-progress/+server.ts) (GET, SSE)
- [chunk-transfer.ts](../../src/lib/server/chunk-transfer.ts), [finalize-upload.ts](../../src/lib/server/finalize-upload.ts), [upload-state.ts](../../src/lib/server/upload-state.ts), [upload-progress.ts](../../src/lib/server/upload-progress.ts), [safe-path.ts](../../src/lib/server/safe-path.ts)

Client and shared:
- [upload-constants.ts](../../src/lib/upload-constants.ts) - `CHUNK_SIZE` (5 MiB, "keep server in sync"), `computeTransferId`, `totalChunks`.
- [upload-conflict.ts](../../src/lib/upload-conflict.ts) (+ [test](../../src/lib/upload-conflict.test.ts)) - `ConflictChoice` (`overwrite`, `skip`, `keep-both`), safe default parsing, `keepBothName` (`name (1).ext`, incrementing until free; dotfiles have no extension and subfolders stay in place).
- [upload.svelte.ts](../../src/routes/cloud/files/upload.svelte.ts) - `UploadManager` class and `uploads`, the one queue for the site, so an upload carries on while moving between pages.

## Interfaces

- SSE events: `saving {filename, written, total}`, `complete`, `error {message}`. The session binds the login that first created it (stream or init, whichever comes first); any other login gets 403 on the stream and on init. Replays the bounded history then streams live; closes on complete or error; `cancel` removes the emitter listener when the client disconnects.
- Init body: `uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles, conflict?` (`conflict` is `overwrite`, `skip` or `keep-both`; anything else or omitted is treated as `skip`). Response `{ received[], done }`. 400 invalid `transferId` (hex, 8 to 64 chars), invalid path, or invalid fields: `size`, `totalChunks`, `fileIndex`, `totalFiles` must be non-negative integers with `fileIndex < totalFiles` and `totalChunks == totalChunks(size)` (empty file → 1 chunk), checked by `isValidUploadInit` in [upload-constants.ts](../../src/lib/upload-constants.ts); 403 unless `edit` on `destPath`; 409 if the `transferId` is owned by another login or belongs to another dest or filename. A resume updates the existing transfer's `conflict` to the new request's choice before any finalize.
- Check body: `destPath, filenames[]` (relative paths for folder uploads). Response `{ clashes[] }` naming the requested filenames already present. 400 invalid request/path; 403 unless `edit` on `destPath`; 502 on storage failure. It groups targets by folder, lists each target folder once, and caps concurrent listings at 4.
- Chunk query: `transferId, uploadId, index, fileIndex, totalFiles`; body raw bytes. 403 unless the caller's login owns the transfer (`canWriteChunk`), then 400 / 404 / 403 as appropriate; 200 `{ index, finalized }`.

## Behavior

- Two ids: `uploadId` (SSE only; the client uses one per file, with `totalFiles` 1, so it learns about each file) and `transferId` (per file, deterministic SHA-256 of login, dest, name, size, mtime so re-uploads resume and two users never share an id).
- Transfers are owned by the login that started them. `createChunkTransfer` claims the map slot before its first await, so two concurrent first inits of one id end with one record and one chunk dir.
- Chunks are never assembled into one file; they stream in order to WebDAV (`assemble` is unused).
- `claimFinalize` is a synchronous flag giving exactly-once finalize. `finalizeFile` reports failures via SSE (no throw) and releases the claim so a retry can work. Ending a save (success or failure) refreshes `lastActivity`, so a long save does not leave the transfer looking stale. `markDone` keeps a tombstone so a retried last chunk gets `finalized: true`.
- `resolveUploadPath` rejects filenames with empty, `.` or `..` segments or raw separators, and blocks escape from `destPath`; subpaths are allowed for folder uploads.
- Conflicts: the client pre-checks a picked batch once before starting. If any target exists it asks once per batch: Overwrite (explicit `overwrite`), Skip (`skip`), or Keep both (`keep-both`); no clashes starts without a prompt with the non-overwriting default. The server enforces the stored choice: `skip` skips an existing target at init or at the final write, `keep-both` lists the target folder and writes the next free `name (n).ext`, and only `overwrite` replaces a file. Non-overwrite writes use `If-None-Match: *`, so a file appearing between init and finalize (or between the keep-both listing and write) is never replaced; keep-both retries the next name on 412. Retrying a failed file keeps the batch's choice. A file left out this way ends with `complete` carrying `skipped: true`, so the page counts it as skipped, not uploaded.
- Event history is bounded: only the latest `saving` per filename plus terminal events, so its size grows with file count, not upload length.
- Cleanup on init removes transfers and progress sessions idle for over 30 minutes, measured from last activity (init/resume, accepted chunk, emitted event, save ending either way). A transfer being saved (`finalizing` and not `done`) is never removed; the storage timeouts in [webdav.ts](../../src/lib/webdav.ts) release a hung save. A resume recreates a missing chunk folder. Each accepted chunk also touches the matching progress session, so a long upload still receives `complete`.
- Client: files one after another, each waiting, sending, saving, done or failed. A failure stays listed with Retry and does not hold up the rest. Stop drops what is not saved; choosing the same file again resumes from the chunks the server still has. Sequential chunks, 3 attempts with 500 ms x attempt backoff, pause via AbortController (abort not counted as failure), speed EMA 0.7/0.3. It must close the EventSource on `complete`/`error`, or the native reconnect replays history. `uploadId` uses `crypto.randomUUID` with a Math.random fallback for plain-http origins.

## Gotchas

- `complete` fires only for `fileIndex === totalFiles - 1`; a client that batches files must finish them in order.
