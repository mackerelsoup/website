# Graph Report - zt  (2026-12-28)

## Corpus Check
- 140 files · ~67,212 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1311 nodes · 2649 edges · 77 communities (68 shown, 9 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 231 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `1d0fdf78`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions.ts
- Grant
- UploadLine.svelte
- model.test.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- Files
- conventions.md
- devDependencies
- .change
- npm Scripts
- Postgres Compose Service
- totalChunks
- TypeScript Config
- vite.config.ts
- PreviewPane.svelte
- package.json
- eslint
- manifest.json
- Open questions, risks, contradictions
- Cabinet.svelte
- no-access/+page.svelte
- Root Layout & Favicon
- chunk-transfer.ts
- round2
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- format.ts
- disk-space.ts
- env
- CLAUDE.md Agent Instructions
- publish
- SvelteKit HTML Shell (app.html)
- finish
- env
- robots.txt Allow-All Crawling
- check
- finish
- Actions.svelte
- code
- review
- finalize-upload.ts
- files/+page.server.ts
- Files
- upload-conflict.ts
- Popup.svelte
- cabinet-access.ts
- init/+server.ts
- Database
- finalize-upload.ts
- Popup.svelte
- cabinet-index.ts
- Accordion.svelte
- Sheet.svelte
- ref_bun_test
- UploadManager
- parentOf
- eslint
- admin/+page.svelte
- Admin dashboard
- Codebase context
- @eslint/js
- @sveltejs/vite-plugin-svelte
- Explorer.svelte
- architecture.md
- Server-side slice (hooks, $lib, server routes, config)
- Handoff: file cabinet and explorer
- cloud/+page.svelte
- File cabinet
- HelpOverlay.svelte
- Survey (Phase 1)
- RequestFolder.svelte
- Architecture
- folderHref

## God Nodes (most connected - your core abstractions)
1. `Files` - 38 edges
2. `getAccessLevel()` - 26 edges
3. `Exported library functions` - 24 edges
4. `nameOf()` - 21 edges
5. `finalizeFile()` - 20 edges
6. `Files` - 19 edges
7. `normalizePath()` - 17 edges
8. `env` - 16 edges
9. `UploadManager` - 16 edges
10. `@sveltejs/kit` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `6. Conventions and patterns` --references--> `attempt()`  [INFERRED]
  context/_raw/server.md → src/routes/cloud/admin/+page.server.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `Config and docs` --references--> `getAccessLevel()`  [INFERRED]
  context/open-questions.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (77 total, 9 thin omitted)

### Community 0 - "permissions.ts"
Cohesion: 0.22
Nodes (15): Suspected bugs and risks, drizzle-orm, client, db, folder, folderPermission, folderRequest, denyFolderRequest() (+7 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.18
Nodes (9): { d, size = 16, width = 1.2 }, open, { pop = false }, sending, title, total, FileState, UploadFile (+1 more)

### Community 3 - "model.test.ts"
Cohesion: 0.11
Nodes (20): Gotchas, targets(), binding(), buildCabinet(), file(), byName(), canMoveInto(), flattenLabel() (+12 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.07
Nodes (24): arrived, at, below, cabinet, crumbs, entries, files, full (+16 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.07
Nodes (34): Item, Bay, Folder, whereIs(), { at }, bar, barred, counter (+26 more)

### Community 7 - "Files"
Cohesion: 0.34
Nodes (14): Code patterns, Files, 6. Conventions and patterns, `src/lib/server`, approveFolderRequest(), normalizePath(), validateFolderName(), validateFolderPath() (+6 more)

### Community 8 - "conventions.md"
Cohesion: 0.13
Nodes (14): gitignorePath, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, typescript-eslint@^8.54.0, @eslint/compat (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.10
Nodes (19): devDependencies, client-zip@2.5.1, drizzle-kit@^0.31.8, drizzle-orm@^0.45.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, svelte-check@^4.3.6, @sveltejs/kit@^2.50.2 (+11 more)

### Community 10 - ".change"
Cohesion: 0.21
Nodes (5): key(), release(), itemFields(), post(), inside()

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "totalChunks"
Cohesion: 0.30
Nodes (9): Interfaces, Resolved (upload init validation and transfer ownership, issue #24, 2026-12-06), `src/lib` (importable from client code unless under `server/`), 3. Public interfaces, CHUNK_SIZE, computeTransferId(), isValidUploadInit(), ok (+1 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "vite.config.ts"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "package.json"
Cohesion: 0.12
Nodes (17): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, tailwindcss@^4.1.18, @tailwindcss/typography@^0.5.19, name (+9 more)

### Community 18 - "eslint"
Cohesion: 0.10
Nodes (19): RFC-5987, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup() (+11 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "Open questions, risks, contradictions"
Cohesion: 0.20
Nodes (10): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), Resolved (registered Folder renames, issue #28, 2026-12-06), Resolved (upload overwrite prompt, issue #26, 2026-12-27), Resolved (upload progress stream, issue #23, 2026-12-06) (+2 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (57): active, back(), base, bays, below(), byBay, camera, cancelOpening() (+49 more)

### Community 24 - "chunk-transfer.ts"
Cohesion: 0.21
Nodes (9): canWriteChunk(), createChunkTransfer(), getTransfer(), ROOT, dirs, Meta, transfers, writeChunk() (+1 more)

### Community 25 - "round2"
Cohesion: 0.06
Nodes (50): GH_TOKEN, OWNER, outputs, permissions, runs-on, steps, jobs, gate (+42 more)

### Community 26 - "decide.ts"
Cohesion: 0.05
Nodes (46): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, defaults, run (+38 more)

### Community 27 - "opencode.json"
Cohesion: 0.11
Nodes (18): autoupdate, name, model, deepseek-v4.1-flash, apiKey, baseURL, permission, bash (+10 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "format.ts"
Cohesion: 0.21
Nodes (12): 2. Key components and responsibilities, holdsSelected, {
		number,
		y,
		bay,
		folders,
		on,
		shade,
		selected,
		hovered,
		opened,
		query,
		canAdd,
		ondrawer,
		onhover,
		onpick,
		onnewfolder,
		isPicked,
		ticked: drawerTicked,
		filed,
		onfiled
	}, part, placed, placeFolders(), formatDuration(), formatModified() (+4 more)

### Community 31 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 32 - "env"
Cohesion: 0.06
Nodes (33): required, type, required, defaults, run, env, BODY, BRANCH (+25 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.29
Nodes (4): CLAUDE.md Agent Instructions, Domain Docs Agent Guide, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

### Community 34 - "publish"
Cohesion: 0.33
Nodes (6): publish, sha, if, needs, outputs, runs-on

### Community 36 - "finish"
Cohesion: 0.29
Nodes (8): permissions, permissions, permissions, contents, issues, pull-requests, permissions, permissions

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "finish"
Cohesion: 0.25
Nodes (8): if, needs, outputs, runs-on, finish, result, value, outputs

### Community 41 - "Actions.svelte"
Cohesion: 0.13
Nodes (17): Ask, ask, busy, download(), downloadPaths, {
		files,
		targets
	}, name, picked() (+9 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, runs-on, timeout-minutes, jobs, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "finalize-upload.ts"
Cohesion: 0.22
Nodes (19): Behavior, Files, Storage (WebDAV), 3. Public interfaces, Exported library functions, HTTP endpoints, Load and action shapes, storage() (+11 more)

### Community 45 - "files/+page.server.ts"
Cohesion: 0.14
Nodes (21): Request flow, Behavior, Gotchas, Permissions, Gotchas, Resolved (path security fixes, 2026-12-04), ACCESS_RANK, LoadedGrant (+13 more)

### Community 46 - "Files"
Cohesion: 0.18
Nodes (5): Files (`src/lib/cabinet/`), Files, actionsFor(), options, waiting

### Community 47 - "upload-conflict.ts"
Cohesion: 0.24
Nodes (10): Files, Gotchas, Upload pipeline, ChunkTransfer, basenameOf(), ConflictChoice, DEFAULT_CONFLICT, keepBothName() (+2 more)

### Community 48 - "Popup.svelte"
Cohesion: 0.13
Nodes (9): svelte@^5.51.0, svelte, Change, Edit, Sheet, Spot, View, addPicks() (+1 more)

### Community 49 - "cabinet-access.ts"
Cohesion: 0.14
Nodes (15): @sveltejs/kit, Access, accessOf(), level(), diskUse(), grantsOf, list(), openFolder() (+7 more)

### Community 50 - "init/+server.ts"
Cohesion: 0.20
Nodes (11): 7. Non-obvious behavior / gotchas, cleanupStaleTransfers(), isComplete(), isValidTransferId(), receivedChunks(), resolveUploadPath(), cleanupStaleSessions(), namesIn() (+3 more)

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 52 - "finalize-upload.ts"
Cohesion: 0.32
Nodes (12): Upload pipeline (end to end), Decisions, Behavior, claimFinalize(), markDone(), streamChunksInOrder(), existingNames(), FinalizeCtx (+4 more)

### Community 53 - "Popup.svelte"
Cohesion: 0.19
Nodes (19): facts, sizeOf(), Place, cabinetFor(), fileKind(), inWords(), kindOf(), some() (+11 more)

### Community 54 - "cabinet-index.ts"
Cohesion: 0.08
Nodes (29): webdav@^5.9.0, webdav, CabinetIndex, Entry, Holds, IndexFolder, byName(), CanSee (+21 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.14
Nodes (13): art, at, {
		folder,
		picked,
		onopen,
		onback
	}, AccordionGeometry, ACCORDIONS, Box, lifted, page (+5 more)

### Community 56 - "Sheet.svelte"
Cohesion: 0.13
Nodes (16): Contents, hash(), stagger(), at, cls, column, crumbs, date() (+8 more)

### Community 57 - "ref_bun_test"
Cohesion: 0.30
Nodes (6): progressStream(), getOrCreateUploadSession(), UploadEvent, uploads, UploadSession, GET()

### Community 58 - "UploadManager"
Cohesion: 0.13
Nodes (10): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice, Stopped (+2 more)

### Community 59 - "parentOf"
Cohesion: 0.24
Nodes (11): changed(), choose(), menu(), onkeydown(), preview, step(), up(), itemOf() (+3 more)

### Community 61 - "admin/+page.svelte"
Cohesion: 0.20
Nodes (3): { data, form }, pending, { data, params }

### Community 62 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 63 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 66 - "Explorer.svelte"
Cohesion: 0.06
Nodes (29): acts, { at }, barred, broken, by, COLUMNS, counter, cursor (+21 more)

### Community 68 - "architecture.md"
Cohesion: 0.13
Nodes (10): volumes, pgdata, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), README, App (+2 more)

### Community 70 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.09
Nodes (23): Auth and identity, Behavior, Files, Gotchas, 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out (+15 more)

### Community 72 - "Handoff: file cabinet and explorer"
Cohesion: 0.33
Nodes (5): Finish, Handoff: file cabinet and explorer, Known gaps, Testing, Where things stand

### Community 77 - "File cabinet"
Cohesion: 0.50
Nodes (4): Behavior, File cabinet, Files, URL

### Community 78 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 81 - "Survey (Phase 1)"
Cohesion: 0.25
Nodes (7): Entry points, Existing docs, graphify-out, Size, Stack, Survey (Phase 1), Top-level layout

### Community 84 - "RequestFolder.svelte"
Cohesion: 0.33
Nodes (4): busy, { files, pending }, name, problem

### Community 85 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 86 - "folderHref"
Cohesion: 0.29
Nodes (7): Behavior, File browser UI, Gotchas, Keyboard model (explorer), Which layout, switchCabinet(), folderHref()

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Access Level`, `Folder`, `Personal Folder`, `Protected Root` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 613 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `code` to `env`, `publish`, `check`, `finish`, `review`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Access Level`, `Folder` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `model.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10846560846560846 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `round2` to `decide.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `CloudFiles.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._