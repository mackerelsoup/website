# UI / client-side slice

Scope: all `.svelte` under `src/routes/**`, `src/routes/cloud/files/upload.svelte.ts`, `format.ts` (+test), `src/routes/layout.css`, `src/routes/cloud/layout.scss`, `src/app.html`, `src/lib/assets/`, `docs/design/miller/*.html`. Working tree documented (uncommitted edits to `files/+page.svelte` and `components/ListPane.svelte` included).

## 1. Purpose

The browser half of a Tailscale-gated WebDAV drive. Three user-facing surfaces:
- `/cloud/files`: a keyboard-driven, vim-style "Miller columns" file browser (parent pane / list / preview) with select, rename, delete, new-folder, and chunked upload with pause/resume.
- `/cloud/admin`: an admin table UI for folder requests and grants.
- `/cloud`, `/cloud/no-access`: a retro "AV-1" offline landing and an access-denied page.
The root `/` page is the untouched SvelteKit starter placeholder.

## 2. Key components and responsibilities

Render tree (files page):
`src/routes/+layout.svelte` (imports `layout.css`, sets favicon from `src/lib/assets/favicon.svg`, renders children) -> `cloud/files/+page.svelte` ->
- `folder-modal.svelte` (native `<dialog>` for "new folder")
- `components/Header.svelte` (ASCII "cloud" wordmark, hostname/access-level line; contains `DiskGauge.svelte`)
- request-folder notice/form (inline in the page), toolbar (inline), form-result notice
- `components/UploadBlock.svelte` and `SelectBlock.svelte` (mobile-only stack, shown only when upload active or selecting)
- `.body` grid: `ParentPane.svelte` | `ListPane.svelte` | `PreviewPane.svelte`
- `components/StatusBar.svelte` (mode chip, "N of M", contextual key hints)
- `components/HelpOverlay.svelte` (modal key reference, only when `helpOpen`)
- hidden forms `#delete-one` / `#delete-many` and two hidden file inputs (files / `webkitdirectory` folder), all in the page.

Per file:
- `cloud/files/+page.svelte` (~563 lines): the orchestrator. Owns all page state (filter, cursor, selection, rename, confirm, help, sheet, modal), the global keydown handler, delete/copy-link logic, creates the `UploadManager`, defines the `--m-*` colour variables on `.files`.
- `ListPane.svelte`: filter input, header row, `..` row (when path is not `/`), one `<a data-row id="row-{i}">` per entry, inline rename form (replaces the row), per-row "..." button (narrow screens only). Click on desktop only highlights (preventDefault; ctrl/meta click passes through); on narrow screens a tap navigates unless selecting; dblclick opens.
- `PreviewPane.svelte`: right pane on desktop, bottom sheet on narrow (`sheetOpen`). Shows image preview (via `/cloud/file?path=`, falls back to pixel-art SVG folder/doc icon on error or non-image), metadata list (type, size, modified, access, path), action chips (open, rename, copy link, delete/confirm). Embeds `UploadBlock` (desktop-only) and `SelectBlock` (desktop-only, when selecting).
- `ParentPane.svelte`: links to sibling Folders of the current path (from `data.siblings`), current one highlighted; empty at `/`. Path title uses an rtl/ltr trick to truncate from the start.
- `UploadBlock.svelte`: renders `UploadManager` state: error (dismiss), done, uploading/saving/paused with a 28-cell block-character progress bar, speed, ETA, pause/resume button.
- `SelectBlock.svelte`: "N selected - size", delete / confirm-delete (submit button targeting `form="delete-many"`) / cancel.
- `StatusBar.svelte`: `mode` (normal|select|upload) chip + position + hints list.
- `HelpOverlay.svelte`: static key table; edit-only rows hidden unless `canEdit`; focuses close button; scrim click closes.
- `DiskGauge.svelte`: fetches disk usage every 60s, draws bar; state healthy (<60%) / warning (<85%) / critical.
- `folder-modal.svelte`: name input with client validation mirroring the server (`/` or `\`, `.`/`..` reserved); posts `?/createFolder`.
- `format.ts`: pure helpers `formatBytes`, `formatModified`, `parentPath`, `barCells`, `formatDuration`, `isImage`, `neighborImages`. `format.test.ts` (bun test) covers formatBytes, formatModified, parentPath, barCells, isImage, neighborImages (not formatDuration).
- `upload.svelte.ts`: client `UploadManager` class (see section 4).
- `cloud/admin/+page.svelte`: pending requests table (approve with editable target path, deny with `confirm()`), grants table (revoke with `confirm()`), "add grant" form. A single `pending` flag disables every button during a submit.
- `cloud/no-access/+page.svelte`: denial message with login from `data.login`; back button (history) or link to `/cloud`.
- `cloud/+page.svelte`: "AV-1" CRT/scanline scene; renders `components/Offline.svelte` (large ASCII "offline" letters) when `data.isOnline` is false. The server load redirects to `/cloud/files` when WebDAV is reachable, so this page is effectively only seen when offline.
- `src/routes/+page.svelte`: SvelteKit starter text. `src/app.html`: stock shell, `data-sveltekit-preload-data="hover"` on body.
- `src/lib/assets/favicon.svg`: only asset.
- `docs/design/miller/Miller.dc.html`, `Miller-Upload.dc.html`: static design mockups ("Miller columns", "Miller upload state") at 1280x760, same palette (#12131c ground) and JetBrains Mono, with an `<x-dc>` wrapper and a `support.js`. They are the origin of the current files-page look; intent only, not part of the build.

## 3. Public interfaces

Page data consumed (from server loads, documented by another slice):
- `/cloud/files` load: `files` (webdav `FileStat[]`), `path`, `accessLevel` ('view'|'edit'|null), `requestState` ('pending'|'eligible'|null, only at `/`), `siblings` ({basename, filename}[]), optional `error: true` (renders "connection refused"). `form` prop carries `{success, message}` from actions.
- `/cloud` load: `isOnline`.
- `/cloud/admin` load: `requests` (id, tailscaleLogin, requestedName, createdAt Date), `grants` (id, path, login or null, access), `folders` (id, path).
- `/cloud/no-access` load: `login`.

Form actions called (all progressively enhanced with `use:enhance`):
- files: `?/requestFolder` (name), `?/rename` (returnPath, path, isDirectory, newName), `?/delete` (path, isDirectory, returnPath), `?/deleteMany` (returnPath + repeated path/isDirectory), `?/createFolder` (returnPath, name).
- admin: `?/approve` (id, path), `?/deny` (id), `?/revoke` (id), `?/grant` (path, login, access).

HTTP endpoints called by client code:
- `GET /cloud/file?path=` (open file in new tab, image previews, prefetch of neighbouring images, copy-link URL).
- `POST /cloud/files/upload/init` (JSON), `PUT /cloud/files/upload/chunk?transferId&index&uploadId&fileIndex&totalFiles` (octet-stream body), `GET /cloud/files/upload-progress?id=` (SSE via EventSource).
- DiskGauge: `GET /cloud/api/disk-space` against a hardcoded absolute tailnet URL (see `DiskGauge.svelte`); Header also hardcodes the text "zt@homelab".
- Navigation: `goto('/cloud/files?path=...')`; `invalidateAll()` after upload completes.
Also imports `$lib/upload-constants` (`computeTransferId`, `totalChunks`, `CHUNK_SIZE`).

Component props (summary):
- ListPane: rows, total, path, cursor, selected (Set), selecting, renaming; bindable renameValue, filter, filterEl; callbacks onpick(i, MouseEvent), onopen(i), onmenu(i), oncancelRename.
- PreviewPane: entry, accessLevel, upload, selecting, selectedCount, selectedBytes, confirming, copied, sheetOpen; callbacks onopen, onrename, oncopy, ondelete, oncancelConfirm, onclose.
- SelectBlock: count, bytes, confirming, oncancel, ondelete. UploadBlock: upload. StatusBar: mode, position, canEdit. HelpOverlay: canEdit, onclose. Header: accessLevel. ParentPane: path, siblings. Modal: bindable showModal, path.
- Cross-component coupling by DOM id: delete confirm buttons in PreviewPane/SelectBlock submit forms `#delete-one` / `#delete-many` via the `form=` attribute; rows are focused by id `row-{i}`.

Keyboard shortcuts (files page, global keydown on window; ignored with ctrl/meta/alt, while the new-folder modal is open, or while typing in input/textarea/select/contenteditable; Enter/space left to focused buttons and non-row links):
- Always: `k` / ArrowDown = cursor down; `j` / ArrowUp = cursor up (j is UP, k is DOWN, inverted from vim); `l`, `o`, Enter = open (dir navigates, file opens in new tab); `h`, Backspace = parent; `/` = focus filter; `?` = open help (closes it when open); `y` = copy file link (on a file); `p` = pause/resume (only during `uploading`; no edit check); Escape = layered dismiss: confirm, help, sheet, rename, select mode, then clear filter.
- Edit access only: `K` / `J` (shift) = move and extend range selection (auto-enters select mode); space = enter select mode and toggle current; `a` = select all (visible rows); `u` = upload files; `U` = upload folder; `r` = rename; `d` = ask delete; `n` = new folder.
- While confirming delete: `y` or Enter confirms; any other key cancels.
- Filter input: Escape clears and blurs; Enter blurs. Rename input: Escape cancels. Modal: Enter submits, Esc closes (native dialog).
- Mouse: click highlights (desktop) / opens (narrow); shift-click ranges while selecting; dblclick opens; "..." button opens the bottom sheet (narrow).

## 4. Data models (client state)

Files page runes state: `filter`, `filterEl`, `cursorRaw` (clamped into derived `cursor`), `selecting`, `selected: Set<filename>` (replaced, never mutated, to trigger reactivity), `anchor` (range anchor index), `renaming` (filename or null), `renameValue`, `confirming`, `helpOpen`, `sheetOpen`, `copied`, `showModal`, input element refs. Derived: `access`, `canEdit`, `rows` (copy of `data.files` sorted folders-first then by `localeCompare` on basename, filtered by case-insensitive substring), `cur`, `mode` (select beats upload beats normal), `position` string, `selectedBytes` (summed over all files, not just visible rows).

`UploadManager` (class with `$state` fields), `phase`: `idle | uploading | saving | done | error`. Other fields: `error`, `percent`, `uploadingFilename/Index/Total`, `speed` (EMA 0.7/0.3), `eta` (null until a chunk is timed), `savingFilename/Written/Total`, `paused`, `controller` (AbortController), private `totalBytes`, `doneBytes`, `pauseResolve`. "Paused" is a boolean overlay on `uploading`, not a phase.
Flow: `start(destPath, FileList, useRelativePaths)` generates a UUID (`crypto.randomUUID`, or a Math.random fallback for non-secure contexts) as an SSE-only `uploadId`, opens an EventSource, then per file: computes `transferId` (from dest, filename, size, lastModified), POSTs init (server answers `done` or the `received` chunk indices, giving resume/idempotency), PUTs missing chunks sequentially with up to 3 attempts (backoff 500ms x attempt). SSE events: `error`, `saving` (phase becomes saving), `complete` (phase `done`, closes ES; after 1200ms resets to `idle` and calls `invalidateAll()`).

Other shapes: DiskGauge `space {totalBytes, usedBytes}` or null plus `error`; folder-modal `name`, `serverError`; admin `pending`.

## 5. Dependencies

In (what the UI needs): server `load`/actions of `files/+page.server.ts`, `cloud/+page.server.ts`, admin and no-access page servers; endpoints `/cloud/file`, upload init/chunk/progress, `/cloud/api/disk-space`; `$lib/upload-constants`; types from `webdav` (`FileStat`) and `$types`.
Out: nothing outside the files route imports `upload.svelte.ts` or `format.ts`.
Libraries: Svelte 5, SvelteKit (`$app/forms`, `$app/navigation`), Tailwind 4 + typography plugin (imported in `layout.css`), Sass. Fonts: system monospace stack in app; Google Fonts only in the design mockups.

## 6. Conventions and patterns

- Svelte 5 runes throughout: `$props`, `$state`, `$derived`, `$effect`, `$effect.pre`, `$bindable`; callback props named `onxxx` rather than dispatched events; snippets only via `{@render children()}`. A class with `$state` fields lives in a `.svelte.ts` file.
- Styling: despite Tailwind being imported, components use scoped `<style lang="scss">` blocks with CSS custom properties. Two palettes coexist: global tokens in `layout.css` (`--bg`, `--surface`, `--accent` blue #7aa2f7, `--mono`) used by admin/no-access; the files page defines its own `--m-*` palette (amber accent #f2b659, ground #12131c) on `.files`, which child components consume (hence HelpOverlay is rendered inside `.files`). `cloud/layout.scss` styles only the offline CRT scene (scanlines, turn-on animation); it is imported by `cloud/+page.svelte`, not by a layout.
- Look: monospace terminal aesthetic, block-character bars, `<kbd>` hints, unicode glyphs and inline SVG instead of an icon library (no `~icons` import found in the UI files, though `unplugin-icons` is in the stack per the survey).
- Responsive switch at 900px: single column, preview becomes a bottom sheet, `.mobile-only` / `.desktop-only` duplicates of Upload/Select blocks.
- Accessibility: aria labels on sections/nav, role=status/progressbar, sr-only "(selected)", roving tabindex on rows, dialog semantics.
- Naming: components PascalCase, except `folder-modal.svelte` (kebab-case).

## 7. Non-obvious behavior / gotchas

- j/k are inverted relative to vim (j = up, k = down), consistently in code, HelpOverlay and StatusBar hints.
- Imports use `./upload.svelte` (no `.ts`), resolving to `upload.svelte.ts`.
- An `$effect.pre` keyed on `data.path` resets cursor/filter/selection/rename on navigation. Delete forms use `use:enhance` (no reload), so `afterDelete` clears transient state itself.
- Selection is keyed by `filename`, so it survives filtering; but `a` selects only filtered rows while `selectedBytes` sums across all files in the directory.
- Preload: an `$effect` creates `Image` objects for up to 2 neighbouring images on each side of the cursor to warm the cache; cleanup blanks their src.
- Copy link falls back to `execCommand('copy')`, and UUID generation to Math.random, because the site may be served over plain http (comments say so).
- Pause: aborts the in-flight chunk fetch, awaits `pauseResolve`, then retries the same chunk (index rolled back). An abort is not counted as a failure. `p` works only while `phase === 'uploading'`. No cancel-upload feature. Starting a second upload while one is active is not guarded (unclear if intended).
- On init failure or exhausted chunk retries the manager sets `error`, closes SSE and stops the whole batch; `start` has a catch-all that also sets error.
- Multi-delete emits one hidden input pair per selected file.
- DiskGauge uses a hardcoded absolute URL (cross-origin if the page is served from another host) and Header hardcodes "zt@homelab" and "tailscale".
- Admin: approve path input is prefilled `/<requestedName>` and editable; deny/revoke confirmation uses browser `confirm()`.
- `cloud/+page.svelte`: `data.isOnline` is only ever false when it renders (server redirects otherwise). no-access uses `typeof window` in the template, so SSR and hydrated output can differ for the back control.
- Cosmetic formatting issues in the uncommitted `+page.svelte` (mixed tab/space indentation in the image-prefetch effect; a `grid-template-columns` declaration and `border` merged onto one line in the `.body` style). Both are still valid.
- Comment in `upload.svelte.ts` `start()` says "this comment needs to be updated" (stale comment about uploadId vs transferId).

## 8. Open questions

- `ARCHITECTURE.md` is known stale (better-auth, admin dashboard described as future work). On the UI side the admin page exists and there is no auth UI. I did not verify its remaining UI claims line by line.
- Is `unplugin-icons` or Tailwind actually used? Tailwind utility classes appear only in `Offline.svelte`; no icon imports found.
- Is the root `/` placeholder meant to redirect or be removed? Unclear.
- Why does DiskGauge use an absolute tailnet URL instead of a relative path? Unclear.
- Intended behaviour for concurrent uploads and for cancelling an upload is not stated.
- The mockups reference `support.js`, which was not checked; they are design references only.
