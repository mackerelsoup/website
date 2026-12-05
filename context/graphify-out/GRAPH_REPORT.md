# Graph Report - zt  (2026-12-05)

## Corpus Check
- 105 files · ~40,890 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 827 nodes · 1644 edges · 52 communities (44 shown, 8 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 249 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `9a95ae56`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- architecture.md
- upload.svelte.ts
- Admin Page & Folder Modal
- conventions.md
- devDependencies
- PreviewPane.svelte
- npm Scripts
- Postgres Compose Service
- admin-auth.ts
- TypeScript Config
- Vite & SvelteKit Build
- PreviewPane.svelte
- dependencies
- download/+server.ts
- routes/+page.svelte
- `src/lib` (importable from client code unless under `server/`)
- Drizzle Kit Config
- lib/index.ts
- Root Layout & Favicon
- UploadManager
- round1
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- steps
- dependencies
- env
- publish
- Survey (Phase 1)
- DiskGauge.svelte
- finish
- env
- `src/lib` (importable from client code unless under `server/`)
- check
- soclaas-round.yml
- @eslint/compat
- code
- review
- Database
- Codebase context
- Upload pipeline
- 4. Data models
- @eslint/compat
- svelte
- @sveltejs/vite-plugin-svelte
- typescript-eslint

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 30 edges
3. ``src/lib/server`` - 19 edges
4. `Files` - 18 edges
5. `finalizeFile()` - 17 edges
6. `env` - 16 edges
7. `normalizePath()` - 16 edges
8. `7. Non-obvious behavior / gotchas` - 16 edges
9. `scripts` - 15 edges
10. `UploadManager` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Gotchas` --references--> `getFreshDiskSpace()`  [INFERRED]
  context/modules/disk-space.md → src/lib/server/disk-space.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Files` --references--> `UploadManager`  [INFERRED]
  context/modules/file-browser-ui.md → src/routes/cloud/files/upload.svelte.ts
- `Rules` --references--> `roundOutcome()`  [INFERRED]
  context/modules/soclaas-pipeline.md → scripts/soclaas/decide.ts

## Import Cycles
- None detected.

## Communities (52 total, 8 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.06
Nodes (71): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes, Code patterns, Business rules (+63 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (34): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+26 more)

### Community 2 - "format.ts"
Cohesion: 0.19
Nodes (16): 2. Key components and responsibilities, parent, { path, siblings }, cells, percent, savingPercent, { upload }, barCells() (+8 more)

### Community 3 - "Exported library functions"
Cohesion: 0.09
Nodes (44): Upload pipeline (end to end), Decisions, Behavior, Files, Storage (WebDAV), Behavior, 3. Public interfaces, Exported library functions (+36 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (41): access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming, copied (+33 more)

### Community 5 - "architecture.md"
Cohesion: 0.06
Nodes (43): volumes, pgdata, Domain Glossary (CONTEXT.md), Disk space, Files, Gotchas, RFC-5987, drizzle-orm (+35 more)

### Community 6 - "upload.svelte.ts"
Cohesion: 0.39
Nodes (6): Files, 3. Public interfaces, CHUNK_SIZE, computeTransferId(), totalChunks(), UploadPhase

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "conventions.md"
Cohesion: 0.15
Nodes (12): gitignorePath, eslint@^9.39.2, @eslint/js@^9.39.2, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, eslint, @eslint/js (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, @iconify/json@^2.2.498, prettier@^3.8.1, svelte-check@^4.3.6, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18 (+9 more)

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

### Community 13 - "admin-auth.ts"
Cohesion: 0.20
Nodes (7): Hook and types, handle(), digest(), isAdminRoute(), isValidAdminAuth(), same(), current

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "dependencies"
Cohesion: 0.13
Nodes (14): prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, @types/node@^22, typescript@^5.9.3, name, private, type (+6 more)

### Community 18 - "download/+server.ts"
Cohesion: 0.12
Nodes (13): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), visit() (+5 more)

### Community 19 - "routes/+page.svelte"
Cohesion: 0.14
Nodes (7): { canEdit, onclose }, closeBtn, keys, {
		count,
		bytes,
		confirming,
		canEdit,
		ondownload,
		oncancel,
		ondelete
	}, hints, {
		mode,
		position,
		canEdit
	}, {data}

### Community 20 - "`src/lib` (importable from client code unless under `server/`)"
Cohesion: 0.31
Nodes (8): Auth and identity, Behavior, Files, Gotchas, `src/lib` (importable from client code unless under `server/`), getDevices(), getOnlineStatus(), TailscaleDevice

### Community 22 - "lib/index.ts"
Cohesion: 0.29
Nodes (6): 1. Purpose, 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice

### Community 24 - "UploadManager"
Cohesion: 0.29
Nodes (3): Config and docs, 4. Data models (client state), UploadManager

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
Cohesion: 0.25
Nodes (8): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, webdav@^5.9.0, html2canvas, postgres, unplugin-icons

### Community 32 - "env"
Cohesion: 0.13
Nodes (15): required, outputs, round, on, workflow_call, result, value, required (+7 more)

### Community 33 - "publish"
Cohesion: 0.33
Nodes (6): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model

### Community 34 - "Survey (Phase 1)"
Cohesion: 0.25
Nodes (7): Entry points, Existing docs, graphify-out, Size, Stack, Survey (Phase 1), Top-level layout

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.20
Nodes (6): cells, error, percent, space, status, { accessLevel }

### Community 36 - "finish"
Cohesion: 0.20
Nodes (11): permissions, if, needs, permissions, runs-on, finish, contents, issues (+3 more)

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "soclaas-round.yml"
Cohesion: 0.15
Nodes (12): defaults, run, jobs, publish, name, sha, permissions, if (+4 more)

### Community 41 - "@eslint/compat"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 45 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 46 - "Upload pipeline"
Cohesion: 0.67
Nodes (3): Gotchas, Interfaces, Upload pipeline

### Community 47 - "4. Data models"
Cohesion: 0.67
Nodes (3): 4. Data models, In-memory state (per Node process, lost on restart), Postgres (Drizzle, `src/lib/server/db/schema.ts`; migration `drizzle/0000_rich_dust.sql`)

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `code`, `review`, `finish`, `check`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.058596491228070174 - nodes in this community are weakly interconnected._
- **Why does `Domain Glossary (CONTEXT.md)` connect `architecture.md` to `Architecture & Design Docs`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.05603864734299517 - nodes in this community are weakly interconnected._