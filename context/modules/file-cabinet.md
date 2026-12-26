# File cabinet

**Purpose:** a folder one level below `/cloud` (`/cloud/zt`) shown as a filing cabinet, from 760px up. Its list on the left is the panel of the [file browser](file-browser-ui.md).

## Files

- [model.ts](../../src/lib/cabinet/model.ts) (+ [test](../../src/lib/cabinet/model.test.ts)) - splitting folders into drawers, hashing, perspective, URLs, move targets, `follow`.
- [Cabinet.svelte](../../src/lib/cabinet/Cabinet.svelte) - drawer and folder state, URL syncing, keyboard, wheel, camera. [Drawer](../../src/lib/cabinet/Drawer.svelte), [Accordion](../../src/lib/cabinet/Accordion.svelte) and [Sheet](../../src/lib/cabinet/Sheet.svelte) are its parts. [accordion-geometry.ts](../../src/lib/cabinet/accordion-geometry.ts) holds the matrices, [cabinet.scss](../../src/lib/cabinet/cabinet.scss) artwork, fonts and keyframes.
- [cabinet-index.ts](../../src/lib/server/cabinet-index.ts) (+ [test](../../src/lib/server/cabinet-index.test.ts)) - three levels in one load, at most 6 requests at a time.
- Routes: [layout load](../../src/routes/cloud/[root=cabinet]/+layout.server.ts) (index), [page load](../../src/routes/cloud/[root=cabinet]/[...path]/+page.server.ts) (open folder), [matcher](../../src/params/cabinet.ts).

## URL

The path below the cabinet is the storage path. `?loose` marks loose files, which have no path. `?drawer=2` or `?drawer=unfiled` picks a closed drawer the path cannot name. `?view=list` shows the full list. Opening adds history; moving between drawers replaces the URL after 600ms.

`RESERVED` in `model.ts` lists the names below `/cloud` that belong to other pages. Those folders have no cabinet.

## Behavior

- Drawers are the first level, folders the second. A drawer holds 16 to 20 folders and runs on into another with the same label. A folder with folders inside is an accordion.
- One click opens a folder; if its drawer is shut, the drawer comes out first (850ms).
- Uploads and new folders go into the open folder, else the highlighted one, else the drawer that is out.
- A folder storage answers 403 or 404 for shows as empty and as an error when opened. Any other fault while loading the index is a 502 page.

## Gotchas

- The layout load must not read `params.path` or `url`, or every click reloads the index.
- Edit buttons on folders in drawers follow the access of the folder in the URL. The server still refuses what is not allowed.
- A URL to a missing folder directly in a drawer shows the closed drawer.
- `Map.groupBy` runs during server rendering and needs Node 21 or later.
- Firefox clips text drawn in perspective, so labels use a flat matrix (`flattenLabel`). Check visual changes in Firefox.
