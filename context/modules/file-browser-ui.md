# File browser UI

**Purpose:** one file browser in three layouts: the explorer (full table), the panel beside the [file cabinet](file-cabinet.md), and the panel alone on phones. The v21 and v20 phone boards of the "Cloud Bookshelf" design are the reference for looks.

## Which layout

[CloudFiles.svelte](../../src/lib/cabinet/CloudFiles.svelte) decides, and every page renders it.

| Where | From 760px | Below 760px |
|---|---|---|
| `/cloud` | Explorer | Panel |
| `/cloud/<root>/...` | Cabinet with the panel | Panel |
| the same with `?view=list` | Explorer | Panel |
| `/cloud/files?path=` (`/`, reserved names, anything outside `/cloud`) | Explorer | Panel |

`folderHref` in [model.ts](../../src/lib/cabinet/model.ts) is the only place that turns a storage path into a URL. `/cloud/files?path=` redirects to it when the folder has a page of its own.

## Files (`src/lib/cabinet/`)

- [files.svelte.ts](../../src/lib/cabinet/files.svelte.ts) - class `Files`: selection, search text and results, open menu, name being typed, messages, offline state, folder counts, and every action. The layouts only draw it. **New actions go here, not in a layout.**
- [CloudFiles.svelte](../../src/lib/cabinet/CloudFiles.svelte) - layout choice and transitions, resolves `contents`, runs the search, follows the open folder after an action.
- [Explorer.svelte](../../src/lib/cabinet/Explorer.svelte) - table, details, footer, keyboard. [Panel.svelte](../../src/lib/cabinet/Panel.svelte) - the narrow list. [HelpOverlay.svelte](../../src/lib/cabinet/HelpOverlay.svelte) - the explorer's keys.
- [Popup.svelte](../../src/lib/cabinet/Popup.svelte) - menus and the delete confirmation; `actionsFor` decides what can be done with a selection. [NameInput.svelte](../../src/lib/cabinet/NameInput.svelte) - inline rename and new folder. [Actions.svelte](../../src/lib/cabinet/Actions.svelte) - move dialog, file pickers, existing-file upload prompt, download form.
- [UploadLine.svelte](../../src/lib/cabinet/UploadLine.svelte), [RequestFolder.svelte](../../src/lib/cabinet/RequestFolder.svelte), [files.scss](../../src/lib/cabinet/files.scss) (shared controls under `.fx`), [icons.ts](../../src/lib/cabinet/icons.ts).
- Do not name a component `Files.svelte`: on Windows it is the same file as `files.svelte.ts`'s import path.

Server: [tree.ts](../../src/lib/server/tree.ts) (tested) walks folders for [api/search](../../src/routes/cloud/api/search/+server.ts) and [api/holds](../../src/routes/cloud/api/holds/+server.ts); [cabinet-access.ts](../../src/lib/server/cabinet-access.ts) answers access questions.

## Behavior

- **Access:** entries the person has no access to are left out, search and counts included. The one exception is `/cloud`: root folders they may not open come along as `contents.locked`, names only, and show as greyed-out "No access" rows that cannot be selected or opened. Root folders offer neither Rename nor Move, because grants go by path. Add is hidden without `edit`.
- **Explorer:** click selects, ctrl/cmd and shift extend, double-click or Enter opens, right-click opens the menu. `Files.selecting` is false for a single highlighted row and true once there are ticks.
- **Panel:** one click opens; Select mode ticks. On a phone a tap on a file opens its menu.
- **Ticks** stay while moving between folders and between cabinet and list. Going to or from `/cloud` clears them.
- **Search** covers everything below the folder on screen: 250ms after typing, at most 150 results or 15s, and it stops when more is typed.
- **Counts** fill in after the list, for the first 200 folders. On `/cloud` in the wide layout, the deep totals of the visible cabinets are prefetched in the background once the shallow counts are in, one cabinet per request, and stop on leaving. Totals of everything below a folder are also asked for the selected cabinet (at once, not after the 500ms delay used when several items are selected), a selection of several, and before a delete. The delete box leaves the text blank for half a second while counting, then says "Counting…", so a quick answer never replaces other words.
- **Going somewhere** uses `Files.go`, which preloads first: if the server is unreachable the list stays with "Offline. List from …", and any other failure is a message.
- **Uploads:** every picker goes through `Actions.svelte`. It pre-checks the batch's target names once; clashes prompt once per batch with Overwrite, Skip and Keep both, and no clashes starts without a prompt.
- **Storage down when `/cloud` first loads** shows the AV-1 scene ([Scene.svelte](../../src/routes/cloud/components/Scene.svelte)), imported lazily because its styles are global.

## Keyboard model (explorer)

`k` / Down is down and `j` / Up is up (intentional); shift extends. `l`, `o`, Enter open; `h`, Backspace go up; `/` search, `?` help, space tick, `a` all, `s` download, `y` copy link, `p` pause or resume, Esc step back. With edit: `u` / `U` upload files / folder, `n` new folder, `r` or F2 rename, `d` or Delete delete.

## Gotchas

- An `{@attach}` or `$effect` that reads `files.edit` runs again on every letter; `NameInput` reads it untracked for that reason.
- SvelteKit returns the current page's data when a preload fails, so `Files.go` compares `data` to notice.
- The page is rendered for a wide window first; CSS hides that layout on phones until the script has started.
- Root `/` redirects to `/cloud` ([+server.ts](../../src/routes/+server.ts)).
