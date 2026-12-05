# Graph Report - zt  (2026-12-05)

## Corpus Check
- 102 files · ~38,393 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 795 nodes · 1533 edges · 54 communities (44 shown, 10 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 203 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `cd0ff8f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Grant
- format.ts
- permissions.ts
- File Browser Page
- disk-space.ts
- architecture.md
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
- package.json
- download/+server.ts
- Server-side slice (hooks, $lib, server routes, config)
- upload.svelte.ts
- eslint-config-prettier
- disk-space.ts
- Root Layout & Favicon
- 7. Non-obvious behavior / gotchas
- round1
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- steps
- dependencies
- env
- domain.md
- Survey (Phase 1)
- SvelteKit HTML Shell (app.html)
- finish
- env
- robots.txt Allow-All Crawling
- check
- publish
- upload-state.ts
- code
- review
- Architecture
- Codebase context
- Database
- Admin dashboard
- DiskGauge.svelte
- finish
- app.d.ts
- drizzle-kit
- eslint-plugin-svelte
- globals

## God Nodes (most connected - your core abstractions)
1. `getAccessLevel()` - 30 edges
2. `Exported library functions` - 27 edges
3. `finalizeFile()` - 17 edges
4. `Files` - 17 edges
5. ``src/lib/server`` - 17 edges
6. `env` - 16 edges
7. `UploadManager` - 15 edges
8. `normalizePath()` - 15 edges
9. `scripts` - 15 edges
10. `prepareDownload()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `8. Open questions` --references--> `listGeneralViewOnlyFolders()`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `6. Conventions and patterns` --references--> `attempt()`  [INFERRED]
  context/_raw/server.md → src/routes/cloud/admin/+page.server.ts

## Import Cycles
- None detected.

## Communities (54 total, 10 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.06
Nodes (74): Request flow, Upload pipeline (end to end), Code patterns, Decisions, Behavior, Files, Gotchas, Permissions (+66 more)

### Community 1 - "Grant"
Cohesion: 0.13
Nodes (15): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+7 more)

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

### Community 3 - "permissions.ts"
Cohesion: 0.07
Nodes (39): Behavior, Files, Storage (WebDAV), `src/lib` (importable from client code unless under `server/`), ADR-0002, RFC-5987, drizzle-orm, @sveltejs/kit (+31 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (39): access, anchor, askDelete(), canEdit, confirmDelete(), confirming, copied, copyLink() (+31 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, @eslint/js@^9.39.2, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, typescript-eslint@^8.54.0, eslint (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, drizzle-orm@^0.45.1, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, svelte@^5.51.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @types/bun@^1.4.2 (+7 more)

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
Cohesion: 0.15
Nodes (12): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+4 more)

### Community 13 - "hooks.server.ts"
Cohesion: 0.23
Nodes (10): Auth and identity, Behavior, Files, Gotchas, Hook and types, handle(), digest(), isAdminRoute() (+2 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "package.json"
Cohesion: 0.13
Nodes (14): prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, svelte-check@^4.3.6, @tailwindcss/typography@^0.5.19, @types/node@^22, name, private, type (+6 more)

### Community 18 - "download/+server.ts"
Cohesion: 0.10
Nodes (16): client-zip@2.5.1, client-zip, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload() (+8 more)

### Community 19 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.14
Nodes (13): 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out, 8. Open questions, Calls into the slice, Calls out, Config and tooling (+5 more)

### Community 20 - "upload.svelte.ts"
Cohesion: 0.26
Nodes (9): Files, Gotchas, Interfaces, Upload pipeline, 3. Public interfaces, CHUNK_SIZE, computeTransferId(), totalChunks() (+1 more)

### Community 22 - "disk-space.ts"
Cohesion: 0.20
Nodes (9): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice, afterDelete() (+1 more)

### Community 24 - "7. Non-obvious behavior / gotchas"
Cohesion: 0.18
Nodes (7): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, UploadManager

### Community 25 - "round1"
Cohesion: 0.06
Nodes (43): defaults, run, if, outputs, permissions, runs-on, types, jobs (+35 more)

### Community 26 - "decide.ts"
Cohesion: 0.08
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, canStart(), Change (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.11
Nodes (18): autoupdate, model, x-test-1, apiKey, baseURL, permission, bash, edit (+10 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "steps"
Cohesion: 0.13
Nodes (15): AUTHOR, GH_TOKEN, LABEL, LABELLER, N, OWNER, steps, env (+7 more)

### Community 31 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 32 - "env"
Cohesion: 0.08
Nodes (24): required, defaults, run, env, BODY, BRANCH, CLAUDE_CODE_VERSION, N (+16 more)

### Community 33 - "domain.md"
Cohesion: 0.18
Nodes (8): CLAUDE.md Agent Instructions, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Domain Docs Agent Guide, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

### Community 34 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 36 - "finish"
Cohesion: 0.29
Nodes (8): permissions, permissions, permissions, contents, issues, pull-requests, permissions, permissions

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "publish"
Cohesion: 0.33
Nodes (6): publish, sha, if, needs, outputs, runs-on

### Community 41 - "upload-state.ts"
Cohesion: 0.31
Nodes (6): emitUploadEvent(), getOrCreateUploadSession(), UploadEvent, uploads, UploadSession, GET()

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, runs-on, timeout-minutes, jobs, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 45 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 46 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 47 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 48 - "DiskGauge.svelte"
Cohesion: 0.12
Nodes (11): cells, error, percent, space, status, { accessLevel }, { canEdit, onclose }, closeBtn (+3 more)

### Community 49 - "finish"
Cohesion: 0.25
Nodes (8): if, needs, outputs, runs-on, finish, result, value, outputs

## Knowledge Gaps
- **14 isolated node(s):** `ADR-0002`, `RFC-5987`, `Miller Mockup Component (DCLogic)`, `Folder`, `Personal Folder` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 348 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `code` to `env`, `check`, `publish`, `review`, `finish`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `RFC-5987`, `Miller Mockup Component (DCLogic)` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.059574468085106386 - nodes in this community are weakly interconnected._
- **Why does `gate` connect `round1` to `steps`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 26 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 26 INFERRED edges - model-reasoned connections that need verification._
- **Should `Grant` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._