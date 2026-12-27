# Handoff: file cabinet and explorer

Updated 2026-12-26. Branch `feat/cloud-explorer`, which starts from `feat/file-cabinet`. Not merged or deployed. Delete this file when the work ships.

How it works: `context/modules/file-browser-ui.md` and `context/modules/file-cabinet.md`.

## Where things stand

| Part | State |
|---|---|
| Cabinet, with its actions and select mode | Built |
| v21 explorer, panel, phone layout, search, uploads per file | Built. Checked in Chrome and Firefox on fake storage |
| **Owner looks at it in Firefox, and on a real phone** | **Next** |
| Merge and deploy | After that |

## Testing

- **The local dev server uses the real storage from `.env`.** The owner allowed test writes only inside `/cloud/zt/test`, and keeps things there: scripts must leave them alone. Test anything that writes on a fake storage server and an empty Postgres instead, by starting the dev server with `WEBDAV_URL` and `DATABASE_URL` pointing at them.
- The scripts in `.cabinet-dev/` (only on this machine) were written for the old sidebar and explorer, and mostly no longer fit. `cdp.mjs` (drives Chrome) and `v19/support.js` (renders the design boards) still work.
- The owner uses Firefox. Its automated screenshots bypass the GPU and do not show GPU drawing faults.

## Known gaps

- Uploading a file whose name is taken replaces it without asking.
- Move offers the folders the cabinet index knows (three levels), plus the ones above and beside the item.
- The production build passes, but the built server has not been run. It needs Node 21 or later.
- "Put back" from a pocket on accordion page 2 returns to page 1, as in v19.
- ESLint reports the same kinds of errors as on `main` (`no-navigation-without-resolve`, `prefer-svelte-reactivity`).

## Finish

Run `/cloud` and a cabinet on real data once more, then delete `.cabinet-dev/` and this file, and merge.
