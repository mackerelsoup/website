# File browser UI

**Purpose:** keyboard-driven "Miller columns" browser at `/cloud/files`: parent pane, list, preview, status bar.

## Files

- [+page.svelte](../../src/routes/cloud/files/+page.svelte) - orchestrator: page state, global keydown handler, delete, download and copy-link logic, creates `UploadManager`, defines the `--m-*` palette on `.files`.
- Components in [components/](../../src/routes/cloud/files/components/): [ListPane](../../src/routes/cloud/files/components/ListPane.svelte), [PreviewPane](../../src/routes/cloud/files/components/PreviewPane.svelte), [ParentPane](../../src/routes/cloud/files/components/ParentPane.svelte), [UploadBlock](../../src/routes/cloud/files/components/UploadBlock.svelte), [SelectBlock](../../src/routes/cloud/files/components/SelectBlock.svelte), [StatusBar](../../src/routes/cloud/files/components/StatusBar.svelte), [HelpOverlay](../../src/routes/cloud/files/components/HelpOverlay.svelte), [Header](../../src/routes/cloud/files/components/Header.svelte), [DiskGauge](../../src/routes/cloud/files/components/DiskGauge.svelte).
- [folder-modal.svelte](../../src/routes/cloud/files/folder-modal.svelte) - native dialog for new folder (client validation mirrors server).
- [format.ts](../../src/routes/cloud/files/format.ts) (+ [test](../../src/routes/cloud/files/format.test.ts)) - pure helpers.
- Other pages: [cloud/+page.svelte](../../src/routes/cloud/+page.svelte) (AV-1 offline scene with [Offline.svelte](../../src/routes/cloud/components/Offline.svelte) and [layout.scss](../../src/routes/cloud/layout.scss)), [no-access](../../src/routes/cloud/no-access/+page.svelte).

## Data and actions

Load data: `files`, `path`, `accessLevel`, `requestState`, `siblings`, optional `error`. Forms use `use:enhance`: `?/requestFolder`, `?/rename`, `?/delete`, `?/deleteMany`, `?/createFolder`. Delete confirm buttons submit hidden forms `#delete-one` / `#delete-many` via the `form=` attribute; rows are focused by id `row-{i}`. Action failures report through `form.message`: a page notice, red when `!form.success` (a partial deleteMany keeps the listing fresh because its report is success-shaped), and the new-folder modal shows `failure` results as its own server error.

## Keyboard model

The global handler ignores ctrl/meta/alt, an open modal, and typing in inputs.

| Keys | Action |
|---|---|
| `k` / Down, `j` / Up | cursor down / up (inverted vs vim) |
| `l`, `o`, Enter; `h`, Backspace | open; parent |
| `/`, `?`, `y`, `p`, `c`, Esc | filter, help, copy link, pause/resume upload, cancel upload, layered dismiss |
| `K` / `J` | extend range selection down / up |
| space, `a`, `s` | toggle select, select all visible, download the selection or highlighted item |
| edit only: `u`, `U`, `r`, `d`, `n` | upload files / folder, rename, delete, new folder |
| while confirming delete | `y` or Enter confirms; any other key cancels |

## Behavior

- Rows: folders first, then `localeCompare`; case-insensitive substring filter. Selection is keyed by filename in a replaced `Set`. An `$effect.pre` on `data.path` resets transient state.
- Uploads are exclusive: while one runs, `u`, `U`, the toolbar upload buttons and drop are blocked with a hint notice ("an upload is already running — cancel it first (c)"); drop's default navigation is prevented during an upload only. `c` (like the UploadBlock cancel button) works while uploading and while saving.
- Download: a `?check` fetch shows refusals in the page, then a native form POST into a hidden iframe lets the browser save the file. The selection stays.
- 900 px breakpoint: single column, preview becomes a bottom sheet, mobile/desktop duplicates of upload and select blocks.
- Image preview via `/cloud/file`; preloads up to 2 neighbour images each side. Copy link falls back to `execCommand` for plain http.

## Gotchas

- `a` selects visible rows but `selectedBytes` sums all files. `p` has no edit check; cancel (`c`) has none either — the local user started the upload.
- DiskGauge and Header hardcodes: [disk-space.md](disk-space.md), [open-questions.md](../open-questions.md).
- Root `/` redirects to `/cloud` ([+server.ts](../../src/routes/+server.ts)).
