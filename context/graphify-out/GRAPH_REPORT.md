# Graph Report - zt  (2026-12-28)

## Corpus Check
- 141 files · ~67,895 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1313 nodes · 2661 edges · 80 communities (72 shown, 8 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 231 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `9fb524e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files/+page.server.ts
- Grant
- UploadLine.svelte
- model.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- Files
- conventions.md
- devDependencies
- ref_bun_test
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
- hooks.server.ts
- Root Layout & Favicon
- chunk-transfer.ts
- round2
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- finalize-upload.ts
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
- getAccessLevel
- Files
- upload-conflict.ts
- Popup.svelte
- cabinet-access.ts
- ref_types
- Database
- upload-state.ts
- Popup.svelte
- cabinet-index.ts
- Accordion.svelte
- UI / client-side slice
- ref_bun_test
- UploadManager
- parentOf
- Admin dashboard
- admin/+page.svelte
- permission
- eslint-config-prettier
- @sveltejs/vite-plugin-svelte
- @sveltejs/vite-plugin-svelte
- Explorer.svelte
- issue
- architecture.md
- with
- Server-side slice (hooks, $lib, server routes, config)
- next
- Handoff: file cabinet and explorer
- dependencies
- typescript-eslint
- cloud/+page.svelte
- round2
- file-cabinet.md
- Survey (Phase 1)
- Files

## God Nodes (most connected - your core abstractions)
1. `Files` - 37 edges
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
- `Which layout` --references--> `folderHref()`  [INFERRED]
  context/modules/file-browser-ui.md → src/lib/cabinet/model.ts
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Config and docs` --references--> `getAccessLevel()`  [INFERRED]
  context/open-questions.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (80 total, 8 thin omitted)

### Community 0 - "files/+page.server.ts"
Cohesion: 0.20
Nodes (17): Suspected bugs and risks, drizzle-orm, client, db, folder, folderPermission, folderRequest, approveFolderRequest() (+9 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.09
Nodes (17): Behavior, File browser UI, Gotchas, Keyboard model (explorer), Which layout, { canEdit, onclose }, closeBtn, keys (+9 more)

### Community 3 - "model.ts"
Cohesion: 0.06
Nodes (42): holdsSelected, {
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
	}, part, placed, addPicks(), binding(), buildCabinet(), file() (+34 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.07
Nodes (31): arrived, at, below, cabinet, changed(), crumbs, entries, files (+23 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.07
Nodes (34): Item, Bay, Folder, whereIs(), { at }, bar, barred, counter (+26 more)

### Community 7 - "Files"
Cohesion: 0.19
Nodes (12): webdav, byName(), CanSee, List, loadCabinetIndex(), inside(), read(), readInside() (+4 more)

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, @eslint/js@^9.39.2, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, eslint (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (15): devDependencies, drizzle-kit@^0.31.8, drizzle-orm@^0.45.1, prettier@^3.8.1, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @tailwindcss/typography@^0.5.19, @types/bun@^1.4.2 (+7 more)

### Community 10 - "ref_bun_test"
Cohesion: 0.19
Nodes (9): Code patterns, 6. Conventions and patterns, hasRawSeparator(), isValidItemName(), validateFolderName(), validateFolderPath(), validateRenameAllowed(), resolveUploadPath() (+1 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "totalChunks"
Cohesion: 0.24
Nodes (12): Files, Gotchas, Interfaces, Upload pipeline, Resolved (upload init validation and transfer ownership, issue #24, 2026-12-06), `src/lib` (importable from client code unless under `server/`), 3. Public interfaces, CHUNK_SIZE (+4 more)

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
Cohesion: 0.13
Nodes (14): prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, svelte-check@^4.3.6, @types/node@^22, name, private, type (+6 more)

### Community 18 - "eslint"
Cohesion: 0.09
Nodes (19): RFC-5987, client-zip@2.5.1, client-zip, basename(), Download, Entry, isSelectable(), lazyStream() (+11 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "Open questions, risks, contradictions"
Cohesion: 0.25
Nodes (8): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), Resolved (registered Folder renames, issue #28, 2026-12-06), Resolved (upload overwrite prompt, issue #26, 2026-12-27), Resolved (upload progress stream, issue #23, 2026-12-06)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (55): active, back(), base, bays, below(), byBay, camera, cancelOpening() (+47 more)

### Community 22 - "hooks.server.ts"
Cohesion: 0.18
Nodes (12): Auth and identity, Behavior, Files, Gotchas, Hook and types, App, Locals, handle() (+4 more)

### Community 24 - "chunk-transfer.ts"
Cohesion: 0.17
Nodes (16): canWriteChunk(), cleanupStaleTransfers(), createChunkTransfer(), getTransfer(), isComplete(), isValidTransferId(), receivedChunks(), ROOT (+8 more)

### Community 25 - "round2"
Cohesion: 0.22
Nodes (9): outputs, runs-on, jobs, gate, round1, body, title, needs (+1 more)

### Community 26 - "decide.ts"
Cohesion: 0.09
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, Change, Finding (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.20
Nodes (10): name, deepseek-v4.1-flash, apiKey, baseURL, provider, soclaas, models, name (+2 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "finalize-upload.ts"
Cohesion: 0.30
Nodes (13): Upload pipeline (end to end), Decisions, Behavior, 7. Non-obvious behavior / gotchas, claimFinalize(), markDone(), streamChunksInOrder(), existingNames() (+5 more)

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
Cohesion: 0.08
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
Cohesion: 0.27
Nodes (17): Behavior, Files, Storage (WebDAV), Exported library functions, storage(), del(), FolderPermissionRow, FolderRow (+9 more)

### Community 45 - "getAccessLevel"
Cohesion: 0.10
Nodes (26): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes, Business rules, Domain (+18 more)

### Community 46 - "Files"
Cohesion: 0.13
Nodes (9): Files (`src/lib/cabinet/`), Files, key(), release(), itemFields(), post(), inside(), actionsFor() (+1 more)

### Community 47 - "upload-conflict.ts"
Cohesion: 0.43
Nodes (5): basenameOf(), DEFAULT_CONFLICT, keepBothName(), parentPrefix(), parseConflictChoice()

### Community 48 - "Popup.svelte"
Cohesion: 0.14
Nodes (11): Change, Edit, Place, Sheet, Spot, View, Holds, busy (+3 more)

### Community 49 - "cabinet-access.ts"
Cohesion: 0.33
Nodes (10): Access, diskUse(), grantsOf, openFolder(), requireAccess(), folderRequestState(), load(), load() (+2 more)

### Community 50 - "ref_types"
Cohesion: 0.17
Nodes (3): { data }, canGoBack, { data }

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 52 - "upload-state.ts"
Cohesion: 0.29
Nodes (6): progressStream(), getOrCreateUploadSession(), UploadEvent, uploads, UploadSession, GET()

### Community 53 - "Popup.svelte"
Cohesion: 0.15
Nodes (27): 2. Key components and responsibilities, facts, sizeOf(), count(), cabinetFor(), fileKind(), inWords(), kindOf() (+19 more)

### Community 54 - "cabinet-index.ts"
Cohesion: 0.14
Nodes (14): accessOf(), list(), limiter(), MAX_REQUESTS, Allow, holds(), List, MAX_FOUND (+6 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.14
Nodes (13): art, at, {
		folder,
		picked,
		onopen,
		onback
	}, AccordionGeometry, ACCORDIONS, Box, lifted, page (+5 more)

### Community 56 - "UI / client-side slice"
Cohesion: 0.25
Nodes (7): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice

### Community 57 - "ref_bun_test"
Cohesion: 0.22
Nodes (8): defaults, run, env, N, name, permissions, run-name, shell

### Community 58 - "UploadManager"
Cohesion: 0.16
Nodes (9): graphify-out, ChunkTransfer, ConflictChoice, FileState, Stopped, UploadFile, UploadManager, uploads (+1 more)

### Community 59 - "parentOf"
Cohesion: 0.28
Nodes (9): round3, secrets, secrets, if, needs, secrets, uses, CLAUDE_CODE_OAUTH_TOKEN (+1 more)

### Community 60 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 61 - "admin/+page.svelte"
Cohesion: 0.29
Nodes (8): GH_TOKEN, OWNER, steps, steps, env, id, if, run

### Community 62 - "permission"
Cohesion: 0.50
Nodes (4): permission, bash, edit, webfetch

### Community 65 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.48
Nodes (7): permissions, contents, issues, pull-requests, permissions, permissions, permissions

### Community 66 - "Explorer.svelte"
Cohesion: 0.06
Nodes (37): svelte@^5.51.0, svelte, acts, { at }, barred, broken, by, choose() (+29 more)

### Community 67 - "issue"
Cohesion: 0.29
Nodes (7): issue, description, required, type, on, workflow_dispatch, inputs

### Community 68 - "architecture.md"
Cohesion: 0.11
Nodes (14): volumes, pgdata, Domain Glossary (CONTEXT.md), Codebase context, Files, How to keep it updated, How to use, README (+6 more)

### Community 69 - "with"
Cohesion: 0.57
Nodes (7): with, with, with, body, issue, round, title

### Community 70 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.12
Nodes (16): 1. Purpose of the slice, 2. Key components and responsibilities, 3. Public interfaces, 4. Data models, 5. Dependencies in and out, 8. Open questions, Calls into the slice, Calls out (+8 more)

### Community 71 - "next"
Cohesion: 0.33
Nodes (6): next, if, needs, permissions, runs-on, actions

### Community 72 - "Handoff: file cabinet and explorer"
Cohesion: 0.33
Nodes (5): Finish, Handoff: file cabinet and explorer, Known gaps, Testing, Where things stand

### Community 73 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 76 - "round2"
Cohesion: 0.50
Nodes (4): round2, if, needs, uses

### Community 77 - "file-cabinet.md"
Cohesion: 0.17
Nodes (8): Behavior, File cabinet, Files, Gotchas, URL, @sveltejs/kit, RESERVED, match

### Community 81 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 92 - "Files"
Cohesion: 0.23
Nodes (14): Files, Gotchas, Permissions, `src/lib/server`, level(), normalizePath(), listPermissions(), assertEditGrantAllowed() (+6 more)

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Access Level`, `Folder`, `Personal Folder`, `Protected Root` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 616 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `code` to `env`, `publish`, `check`, `finish`, `review`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Access Level`, `Folder` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UploadLine.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.09486166007905138 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `round2` to `ref_bun_test`, `parentOf`, `round2`, `next`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `model.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05589225589225589 - nodes in this community are weakly interconnected._