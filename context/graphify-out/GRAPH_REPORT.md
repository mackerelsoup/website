# Graph Report - zt  (2026-12-06)

## Corpus Check
- 107 files · ~40,344 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 861 nodes · 1639 edges · 54 communities (45 shown, 9 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 213 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `499f2a3b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Grant
- format.ts
- file-browser-ui.md
- File Browser Page
- soclaas-queue.yml
- ref_types
- Admin Page & Folder Modal
- conventions.md
- devDependencies
- PreviewPane.svelte
- npm Scripts
- Postgres Compose Service
- hooks.server.ts
- TypeScript Config
- Vite & SvelteKit Build
- PreviewPane.svelte
- dependencies
- eslint
- chunk-transfer.ts
- typescript-eslint
- finalize-upload.ts
- 7. Non-obvious behavior / gotchas
- Root Layout & Favicon
- upload.svelte.ts
- round1
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- Survey (Phase 1)
- upload-state.ts
- env
- CLAUDE.md Agent Instructions
- publish
- SvelteKit HTML Shell (app.html)
- finish
- env
- robots.txt Allow-All Crawling
- check
- finish
- Exported library functions
- code
- review
- Architecture
- Database
- Codebase context
- webdav.ts
- eslint-plugin-svelte
- @sveltejs/adapter-node
- HTTP endpoints
- drizzle-kit
- eslint
- package.json

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 26 edges
2. `getAccessLevel()` - 25 edges
3. `Files` - 19 edges
4. `finalizeFile()` - 17 edges
5. `env` - 16 edges
6. `UploadManager` - 15 edges
7. `resolveAccessLevel()` - 15 edges
8. `normalizePath()` - 15 edges
9. ``src/lib/server`` - 15 edges
10. `scripts` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `8. Open questions` --references--> `listGeneralViewOnlyFolders()`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Files` --references--> `issue()`  [INFERRED]
  context/modules/soclaas-pipeline.md → scripts/soclaas/decide.test.ts
- `Files` --references--> `del()`  [INFERRED]
  context/modules/storage-webdav.md → src/lib/server/bulk-delete.test.ts
- `Behavior` --references--> `deleteManyItems()`  [INFERRED]
  context/modules/storage-webdav.md → src/lib/server/bulk-delete.ts

## Import Cycles
- None detected.

## Communities (54 total, 9 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.06
Nodes (74): volumes, pgdata, Request flow, Code patterns, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary) (+66 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "format.ts"
Cohesion: 0.17
Nodes (17): 2. Key components and responsibilities, parent, { path, siblings }, {
		count,
		bytes,
		confirming,
		canEdit,
		ondownload,
		oncancel,
		ondelete
	}, cells, percent, savingPercent, { upload } (+9 more)

### Community 3 - "file-browser-ui.md"
Cohesion: 0.12
Nodes (11): cells, error, percent, space, status, { accessLevel }, { canEdit, onclose }, closeBtn (+3 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (42): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+34 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "ref_types"
Cohesion: 0.17
Nodes (3): canGoBack, { data }, {data}

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "conventions.md"
Cohesion: 0.15
Nodes (12): gitignorePath, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, @sveltejs/vite-plugin-svelte@^6.2.4, @eslint/compat, eslint-config-prettier (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, prettier-plugin-svelte@^3.4.1, svelte@^5.51.0, svelte-check@^4.3.6, tailwindcss@^4.1.18, @tailwindcss/typography@^0.5.19 (+8 more)

### Community 10 - "PreviewPane.svelte"
Cohesion: 0.18
Nodes (8): webdav, click(), isNarrow(), {
		rows,
		total,
		path,
		cursor,
		selected,
		selecting,
		renaming,
		renameValue = $bindable(),
		filter = $bindable(),
		filterEl = $bindable(),
		onpick,
		onopen,
		onmenu,
		oncancelRename
	}, canEdit, {
		entry,
		accessLevel,
		upload,
		selecting,
		selectedCount,
		selectedBytes,
		confirming,
		copied,
		sheetOpen,
		onopen,
		onrename,
		oncopy,
		ondownload,
		ondelete,
		oncancel,
		onclose
	}, imgFailed, isDir

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "hooks.server.ts"
Cohesion: 0.10
Nodes (22): Auth and identity, Behavior, Files, Gotchas, Disk space, Files, Gotchas, Hook and types (+14 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.18
Nodes (8): @sveltejs/kit@^2.50.2, @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @sveltejs/kit, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 18 - "eslint"
Cohesion: 0.12
Nodes (14): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), visit() (+6 more)

### Community 19 - "chunk-transfer.ts"
Cohesion: 0.25
Nodes (5): getTransfer(), ROOT, transfers, writeChunk(), PUT()

### Community 21 - "finalize-upload.ts"
Cohesion: 0.35
Nodes (9): Upload pipeline (end to end), Decisions, Behavior, ChunkTransfer, claimFinalize(), markDone(), streamChunksInOrder(), FinalizeCtx (+1 more)

### Community 22 - "7. Non-obvious behavior / gotchas"
Cohesion: 0.25
Nodes (9): Admin dashboard, Behavior, Files, Gotchas, Interfaces, Suspected bugs and risks, 7. Non-obvious behavior / gotchas, createDirectory() (+1 more)

### Community 24 - "upload.svelte.ts"
Cohesion: 0.06
Nodes (36): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Files, Gotchas (+28 more)

### Community 25 - "round1"
Cohesion: 0.06
Nodes (50): GH_TOKEN, OWNER, outputs, permissions, runs-on, steps, jobs, gate (+42 more)

### Community 26 - "decide.ts"
Cohesion: 0.05
Nodes (46): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, defaults, run (+38 more)

### Community 27 - "opencode.json"
Cohesion: 0.11
Nodes (18): autoupdate, model, x-test-1, apiKey, baseURL, permission, bash, edit (+10 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "Survey (Phase 1)"
Cohesion: 0.25
Nodes (7): Entry points, Existing docs, graphify-out, Size, Stack, Survey (Phase 1), Top-level layout

### Community 31 - "upload-state.ts"
Cohesion: 0.31
Nodes (6): emitUploadEvent(), getOrCreateUploadSession(), UploadEvent, uploads, UploadSession, GET()

### Community 32 - "env"
Cohesion: 0.06
Nodes (34): required, type, required, defaults, run, env, BODY, BRANCH (+26 more)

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
Cohesion: 0.29
Nodes (7): if, needs, outputs, runs-on, finish, result, value

### Community 41 - "Exported library functions"
Cohesion: 0.33
Nodes (12): Exported library functions, cleanupStaleTransfers(), createChunkTransfer(), isComplete(), isValidTransferId(), receivedChunks(), FolderPermissionRow, FolderRow (+4 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, runs-on, timeout-minutes, jobs, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 45 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 46 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 47 - "webdav.ts"
Cohesion: 0.20
Nodes (16): Behavior, Files, Gotchas, Storage (WebDAV), storage(), del(), deleteItem(), encodePath() (+8 more)

### Community 50 - "HTTP endpoints"
Cohesion: 0.67
Nodes (3): 3. Public interfaces, HTTP endpoints, Load and action shapes

### Community 54 - "package.json"
Cohesion: 0.13
Nodes (14): prettier@^3.8.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, @types/bun@^1.4.2, @types/node@^22, name, private, type (+6 more)

## Knowledge Gaps
- **13 isolated node(s):** `ADR-0002`, `RFC-5987`, `Access Level`, `Folder`, `Personal Folder` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 375 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `code` to `env`, `publish`, `check`, `finish`, `review`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `RFC-5987`, `Access Level` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.05566280566280566 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `round1` to `decide.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `file-browser-ui.md` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._