# Disk space

**Purpose:** show host disk usage in the file browser header.

## Files

- [disk-space.ts](../../src/lib/server/disk-space.ts) - runs `df -B1 --output=size,used,avail /` at import and every 10 s; exports `getCachedDiskSpace`, `getFreshDiskSpace`, `getDiskSpaceError`.
- [api/disk-space/+server.ts](../../src/routes/cloud/api/disk-space/+server.ts) - GET; 200 `{ totalBytes, usedBytes, freeBytes, checkedAt }` or 503 `{ error }`; sends `Access-Control-Allow-Origin: *`.
- [DiskGauge.svelte](../../src/routes/cloud/files/components/DiskGauge.svelte) - fetches `/cloud/api/disk-space` (relative) and polls every 60 s; healthy under 60%, warning under 85%, else critical.
- Started at boot by an import in [hooks.server.ts](../../src/hooks.server.ts).

## Gotchas

- Import side effect; the interval is never cleared or unref'd. GNU `df` only, so macOS and Windows give 503.
- The CORS wildcard is justified in a comment for dev use (a dev server reading the deployed host's numbers); DiskGauge itself fetches relative.
- Header hardcodes "zt@homelab". `getFreshDiskSpace` is commented "use before finalize" but is never called.
