# Handoff: file cabinet (v19)

Written 2026-12-25. Branch `feat/file-cabinet`. Committed on the branch, not merged or deployed. Delete this file when the work ships.

## Where things stand

| Step | State |
|---|---|
| 1. Plan | Approved |
| 2. Test route with fixed data | Done. Owner compared it with v19 and is happy with it |
| 3a. Real data, read-only | Done. Also run on real storage on 2026-12-25: no errors |
| 3b. Actions (upload, new folder, rename, move, delete, download) | Built, tested in Chrome on real storage inside `/cloud/zt/test`. **Owner still has to look at it in Firefox** |
| 3c. Select mode and its bar | Same as 3b |
| 4. "Done when" list on real data, remove test route, docs | **Next** |

New: `src/lib/cabinet/`, `src/lib/server/cabinet-*.ts`, `src/params/cabinet.ts`, `src/routes/cloud/[root=cabinet]/`, `src/routes/cloud/files/+layout.svelte`, `src/routes/cloud/cabinet-test/`, `static/cabinet/` (images and fonts), this file. Changed: `src/routes/cloud/files/+page.server.ts` (the `move` action), `src/lib/webdav.ts` (`moveItem` errors carry `status`), `context/modules/storage-webdav.md`.

## Run it

```
npx vite dev --port 5199 --strictPort
```

- `/cloud/cabinet-test/zt` v19's sample data; also `/zt/Projects/Homelab`, `/zt/Projects/Homelab/Docker/volumes`
- `/cloud/cabinet-test/edge` awkward cases; `/cloud/cabinet-test/empty` empty root
- add `?slow` to an open folder's URL for the loading state

Comparison tools are in `.cabinet-dev/` (ignored through `.git/info/exclude`, so only on this machine). They need the dev server on 5199:

- `node .cabinet-dev/cmp.mjs` runs v19 and the port at 1440x900 and prints the position differences. Expect 0, and up to 0.8 on accordion labels.
- `node .cabinet-dev/beh.mjs` checks behaviour and edge cases.
- `.cabinet-dev/v19/` holds the design source, `.cabinet-dev/shots/` the screenshots.

- `node .cabinet-dev/real.mjs` checks the real routes on fake data: entry and fade, reserved names, narrow screens, access, error states. It needs `bun .cabinet-dev/dav.ts` (fake read-only storage on 5298), an empty Postgres with `drizzle/0000_rich_dust.sql` and some grants, and the dev server started with `WEBDAV_URL=http://127.0.0.1:5298/webdav/` and `DATABASE_URL` pointing at that Postgres. Its login, `mackerelsoup@github`, needs view on `/cloud` and `/cloud/zt/Readonly`, and edit on `/cloud/zt` and `/cloud/nothing`.

All of them drive Chrome. **The owner uses Firefox**, so ask them to look at anything visual there. Firefox's automated screenshots bypass the GPU and will not show GPU drawing faults.

## The code

`src/lib/cabinet/`

- `model.ts` (tested): drawer splitting, hashing, bindings, perspective, `cabinetHref`, `flattenLabel`. Types `CabinetIndex` and `Contents` are what real loads must return.
- `Cabinet.svelte`: state, URL syncing, keyboard, wheel, camera. `Sidebar`, `Drawer`, `Accordion`, `Sheet` are its parts.
- `accordion-geometry.ts`: v19's matrices, extracted by script. `cabinet.scss`: artwork, fonts, keyframes.

How the URL works: the path below the cabinet maps to storage. `?loose` marks loose files, which have no path of their own. `?drawer=2` or `?drawer=unfiled` picks a closed drawer the path cannot name. One click on a folder pulls out its drawer and then opens it (850ms later if the drawer was shut). Opening adds history; moving between drawers replaces the URL after 600ms.

Deliberate differences from v19: envelopes show the modified date; long lists scroll inside the folder; one click opens a folder (asked for on 2026-12-26; v19 took two); an empty root offers "+ New folder"; accordion labels use a flat `matrix()` because perspective text was clipped in the owner's browser.

## Decisions from the owner

- A cabinet is any folder one level below storage `/cloud`: `/cloud/zt`, for example. So the URL equals the storage path.
- One click on a file opens it, as the explorer's open action does (new tab, `/cloud/file?path=`).
- **Reserved names** in one shared constant used by both routing and links: `files`, `file`, `admin`, `api`, `no-access` (and `cabinet-test` while it exists). Those folders stay in the explorer. Names with spaces, `#`, `?` or `%` must survive the URL and a refresh.
- **Move:** first ruled out, then asked for on 2026-12-25. In the cabinet only; the explorer has no move button.
- **After a rename:** update the URL, open the drawer the folder now sorts into, keep it selected. **After a delete:** go to the parent, keep the same drawer open. Keep the existing delete confirmation.
- **Select mode:** a click toggles instead of lifting or opening. Ticks stay while moving between drawers and folders, until an action, Cancel or Escape (changed by the owner on 2026-12-26). Drawers can be ticked too: their heading in the list, or the front of the open drawer. Rename needs exactly one item. Escape leaves select mode before it closes anything. Hide actions the user may not perform. v19's dark controls with brass accents.
- **Binding** by pocket count, loose-files pocket included: 6 is kraft or green, 12 is oxblood or green.
- Geist 400 to 600, self-hosted, inside the cabinet only.
- "Loose files" goes at the end of the last drawer. Below about 900px, show the existing explorer.
- Do not change the `/cloud` explorer, upload pipeline or database schema. Reuse the existing listing, permission, upload, rename and delete code.

## Real data, read-only: what exists

- `RESERVED` and `cabinetFor` in `model.ts`; the route matcher and the explorer's entry both use them.
- `[root=cabinet]/+layout.server.ts` loads the index, `[...path]/+page.server.ts` the open folder and `canEdit`. The layout must not read `params.path` or `url`, or every click reloads the index.
- `cabinet-access.ts`: one grant load per request, 303 to `/cloud/no-access`. `cabinet-index.ts` (tested): at most 6 requests at a time. Entries the person has no access to are left out, files included; the explorer does list such files.
- A folder storage answers 403 or 404 for shows as empty in the drawer and as an error when opened. Any other storage fault while loading the index is a 502 page.
- `files/+layout.svelte` sends `/cloud` to `/cloud/<root>` into the cabinet with the fade. `[root=cabinet]/+layout.svelte` sends windows under 900px to the explorer.
- Disk usage comes from `getCachedDiskSpace()` in the layout load, so it is as fresh as the last index load.

**Timing on real storage (2026-12-25):** `/cloud/zt` (4 drawers, 4 folders inside them) takes about 0.35s from the dev server, index included, so no cache was added. The index makes one request per drawer and per folder in a drawer; time it again if the cabinet grows a lot. If it gets slow, cache the innermost listings by modified date, after checking that our WebDAV server changes a folder's date when something is added or removed. Drawer listings cannot be cached that way: a change inside a folder does not change the drawer's date. `node .cabinet-dev/live.mjs [port]` repeats the read-only browser check.

## Actions and select mode: what exists

- `Actions.svelte` holds every dialog, the upload pickers and progress, the download form and the messages. It posts to the explorer's actions on `/cloud/files` with `fetch` and `deserialize`. Those answer with a redirect when they work **and** when access is denied (`/cloud/no-access`), so `post()` looks at the location.
- `Cabinet.svelte` `changed()` reloads after an action and follows the open folder when it was renamed, moved or deleted. A `$effect.pre` keeps the same drawer out when drawers are added or removed.
- Uploads and new folders go into the open folder, else the highlighted folder, else the drawer that is out (`dir`). Clicking a drawer's heading or front, or moving to another drawer, drops the highlight. Unless a folder is open, New folder also offers the drawer and "as a new drawer". The list marks the folder on screen, down to envelopes. It shows files too, from the listings that came in as folders were opened (`seen`); a folder that is only highlighted shows their number. Clicking an open folder in the list closes it: its row closes everything, a folder inside goes up one step. Scrolling the list does not change drawers while a folder is open.
- `act.mjs` and `cross.mjs` leave alone what is already in `/cloud/zt/test`; the owner keeps things there.
- Move offers the folders the index knows (three levels), plus the ones above and beside the item (`moveTargets`, tested).
- Ticking a folder replaces ticks inside it, and the other way round (`addPicks`, tested). While selecting, a row ticks and its Open button opens. A new folder made while selecting keeps the ticks.
- `node .cabinet-dev/sel.mjs [port]` checks ticking across drawers, and renaming or deleting a whole drawer with faked replies (no writes). `cross.mjs [port]` moves, downloads and deletes files ticked in two folders, inside `/cloud/zt/test`.
- The test route passes `demo`, which turns every action off: **its sample paths look like real ones.** Remove `demo` with the test route.
- **The local dev server uses the real storage from `.env`.** The owner allowed test writes only inside `/cloud/zt/test`. `node .cabinet-dev/act.mjs [port]` runs every action through the page there; it blocks writes elsewhere and removes only what it made. `clash.mjs` checks move conflicts.

## Known gaps

- Renaming and deleting a whole drawer (through select mode) was only tested with faked replies, and moving one not at all: test writes are limited to `/cloud/zt/test`.
- Uploading a file whose name is taken replaces it without asking, as in the explorer.
- Edit buttons follow the access of the folder in the URL. On `/cloud/<root>` that is the root, even though the first drawer is out; the server still refuses what is not allowed.
- The production build passes, but the built server has not been run.
- A URL to a missing folder directly in a drawer just shows the closed drawer. Deeper missing paths show the error state.
- "Put back" from a pocket on accordion page 2 returns to page 1, as in v19.
- `Map.groupBy` runs during server rendering and needs Node 21 or later. Check the version on the host.
- ESLint reports five `no-navigation-without-resolve` errors here; the explorer has the same ones.
- The stagger, reduced-motion and timing values are in place, but motion was only judged by eye.

## Finish

Run the "done when" list on real data: `/cloud` unchanged, an empty root, a drawer with only loose files, 45 folders in one label, 17 subfolders, five levels deep, 60 files in an envelope, a very long name, refresh on an open envelope. Check 1440x900 in Firefox. Then delete `src/routes/cloud/cabinet-test/` (and its name in `RESERVED`), `.cabinet-dev/` and this file, add `context/modules/file-cabinet.md`, update `context/README.md`, `architecture.md` and `conventions.md`, and run `graphify update .`.
