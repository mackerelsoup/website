# Disk space

**Purpose:** show host disk usage in the file browser header.

## Files

- [disk-space.ts](../../src/lib/server/disk-space.ts) - runs `df -B1 --output=size,used,avail /` at import and every 10 s; exports `getCachedDiskSpace`, `getFreshDiskSpace`, `getDiskSpaceError`.
- [api/disk-space/+server.ts](../../src/routes/cloud/api/disk-space/+server.ts) - GET; 200 `{ totalBytes, usedBytes, freeBytes, checkedAt }` or 503 `{ error }`; sends `Access-Control-Allow-Origin: *`.
- [DiskGauge.svelte](../../src/routes/cloud/files/components/DiskGauge.svelte) - always fetches the deployed host (`https://homelab.tail3fdd8a.ts.net:8080/cloud/api/disk-space`), so dev shows real numbers; polls every 60 s; healthy under 60%, warning under 85%, else critical.
- Started at boot by an import in [hooks.server.ts](../../src/hooks.server.ts).

## Gotchas

- Import side effect; the interval is never cleared or unref'd. GNU `df` only, so macOS and Windows give 503.
- The CORS wildcard is justified in a comment for dev use (a dev server reading the deployed host's numbers), and DiskGauge relies on it.
- Header hardcodes "zt@homelab". `getFreshDiskSpace` is commented "use before finalize" but is never called.
