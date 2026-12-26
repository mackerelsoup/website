# Disk space

**Purpose:** show host disk usage in the file browser header.

## Files

- [disk-space.ts](../../src/lib/server/disk-space.ts) - runs `df -B1 --output=size,used,avail /` at import and every 10 s; exports `getCachedDiskSpace`, `getFreshDiskSpace`, `getDiskSpaceError`.
- [api/disk-space/+server.ts](../../src/routes/cloud/api/disk-space/+server.ts) - GET; 200 `{ totalBytes, usedBytes, freeBytes, checkedAt }` or 503 `{ error }`; sends `Access-Control-Allow-Origin: *`.
- The file pages get the cached numbers with their load data (`diskUse()` in [cabinet-access.ts](../../src/lib/server/cabinet-access.ts)) and show them in the footer. `/cloud/api/disk-space` also answers whether the server can be reached.
- Started at boot by an import in [hooks.server.ts](../../src/hooks.server.ts).

## Gotchas

- Import side effect; the interval is never cleared or unref'd. GNU `df` only, so macOS and Windows give 503.
- The CORS wildcard is justified in a comment for dev use (a dev server reading the deployed host's numbers).
- `getFreshDiskSpace` is commented "use before finalize" but is never called.
