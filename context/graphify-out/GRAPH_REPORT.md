# Graph Report - zt  (2026-12-05)

## Corpus Check
- 102 files · ~38,027 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 785 nodes · 1531 edges · 53 communities (42 shown, 11 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 244 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `22462ae1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- disk-space.ts
- Admin Page & Folder Modal
- ESLint & Svelte Config
- devDependencies
- architecture.md
- npm Scripts
- Postgres Compose Service
- hooks.server.ts
- TypeScript Config
- Vite & SvelteKit Build
- PreviewPane.svelte
- package.json
- download/+server.ts
- routes/+page.svelte
- 5. Dependencies in and out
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
- workflow_call
- architecture.md
- upload.svelte.ts
- DiskGauge.svelte
- publish
- env
- `src/lib` (importable from client code unless under `server/`)
- check
- finish
- env
- code
- review
- ListPane.svelte
- Architecture
- Admin dashboard
- Database
- Codebase context
- eslint
- @sveltejs/vite-plugin-svelte
- tailwindcss@^4.1.18
- @types/bun@^1.4.2

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 28 edges
3. ``src/lib/server`` - 19 edges
4. `Files` - 18 edges
5. `finalizeFile()` - 17 edges
6. `env` - 16 edges
7. `normalizePath()` - 16 edges
8. `7. Non-obvious behavior / gotchas` - 16 edges
9. `UploadManager` - 15 edges
10. `scripts` - 15 edges

## Surprising Connections (you probably didn't know these)
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Code patterns` --references--> `claimFinalize()`  [INFERRED]
  context/conventions.md → src/lib/server/chunk-transfer.ts
- `Code patterns` --references--> `createChunkTransfer()`  [INFERRED]
  context/conventions.md → src/lib/server/chunk-transfer.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Upload Pipeline Design Points** — architecture_upload_save_pipeline, architecture_uploadid_vs_transferid, architecture_finalize_claim, architecture_streaming_chunk_assembly, architecture_eventsource_close_race, architecture_pause_via_abortcontroller [EXTRACTED 1.00]
- **Identity Trust Model** — docs_adr_0001_tailscale_identity_over_better_auth_decision, docs_adr_0002_admin_dashboard_basic_auth_decision, architecture_tailscale_identity_headers, docs_adr_0001_tailscale_identity_over_better_auth_header_spoofing_risk, architecture_dev_fallback_identity [INFERRED 0.85]
- **Access Control Resolution** — architecture_getaccesslevel_resolution_rules, context_grant, context_general_grant, context_access_level, context_admin, architecture_permission_data_model [INFERRED 0.95]

## Communities (53 total, 11 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.07
Nodes (64): Request flow, Code patterns, Business rules, Domain, Glossary (summary), Behavior, Files, Gotchas (+56 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (34): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+26 more)

### Community 2 - "format.ts"
Cohesion: 0.16
Nodes (19): 2. Key components and responsibilities, canEdit, {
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
		ondelete,
		oncancelConfirm,
		onclose
	}, imgFailed, isDir, {
		count,
		bytes,
		confirming,
		oncancel,
		ondelete
	}, cells, percent (+11 more)

### Community 3 - "Exported library functions"
Cohesion: 0.08
Nodes (50): Upload pipeline (end to end), Decisions, Behavior, Files, Storage (WebDAV), Behavior, 3. Public interfaces, Exported library functions (+42 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (37): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+29 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.17
Nodes (15): Disk space, Files, Gotchas, Dead code and unused exports, 8. Open questions, getAccessToken(), DiskSpace, execFileAsync (+7 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "ESLint & Svelte Config"
Cohesion: 0.12
Nodes (14): gitignorePath, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, typescript-eslint@^8.54.0, @eslint/compat (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, drizzle-orm@^0.45.1, @iconify/json@^2.2.498, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, svelte@^5.51.0 (+12 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "hooks.server.ts"
Cohesion: 0.25
Nodes (8): Hook and types, App, Locals, handle(), digest(), isAdminRoute(), isValidAdminAuth(), same()

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.22
Nodes (8): @sveltejs/kit@^2.50.2, @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @sveltejs/kit, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "package.json"
Cohesion: 0.19
Nodes (13): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, webdav@^5.9.0, name, private, type (+5 more)

### Community 18 - "download/+server.ts"
Cohesion: 0.25
Nodes (7): Entry points, Existing docs, graphify-out, Size, Stack, Survey (Phase 1), Top-level layout

### Community 19 - "routes/+page.svelte"
Cohesion: 0.11
Nodes (9): { canEdit, onclose }, closeBtn, keys, parent, { path, siblings }, hints, {
		mode,
		position,
		canEdit
	}, { data } (+1 more)

### Community 20 - "5. Dependencies in and out"
Cohesion: 0.20
Nodes (9): 1. Purpose of the slice, 4. Data models, 5. Dependencies in and out, Calls into the slice, Calls out, Environment variable names, In-memory state (per Node process, lost on restart), Postgres (Drizzle, `src/lib/server/db/schema.ts`; migration `drizzle/0000_rich_dust.sql`) (+1 more)

### Community 22 - "lib/index.ts"
Cohesion: 0.29
Nodes (6): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 8. Open questions, UI / client-side slice

### Community 24 - "UploadManager"
Cohesion: 0.17
Nodes (8): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Config and docs, UploadManager

### Community 25 - "round1"
Cohesion: 0.07
Nodes (40): if, outputs, permissions, runs-on, types, jobs, gate, round1 (+32 more)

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

### Community 32 - "workflow_call"
Cohesion: 0.13
Nodes (15): required, outputs, round, on, workflow_call, result, value, required (+7 more)

### Community 34 - "upload.svelte.ts"
Cohesion: 0.22
Nodes (10): Domain Glossary (CONTEXT.md), Files, Gotchas, Interfaces, Upload pipeline, 3. Public interfaces, CHUNK_SIZE, computeTransferId() (+2 more)

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.20
Nodes (6): cells, error, percent, space, status, { accessLevel }

### Community 36 - "publish"
Cohesion: 0.17
Nodes (13): permissions, permissions, publish, sha, contents, issues, pull-requests, if (+5 more)

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 38 - "`src/lib` (importable from client code unless under `server/`)"
Cohesion: 0.21
Nodes (11): Auth and identity, Behavior, Files, Gotchas, 2. Key components and responsibilities, Config and tooling, Routes (server files), `src/lib` (importable from client code unless under `server/`) (+3 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "finish"
Cohesion: 0.25
Nodes (7): if, needs, runs-on, jobs, finish, name, permissions

### Community 41 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "ListPane.svelte"
Cohesion: 0.33
Nodes (3): click(), isNarrow(), {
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
	}

### Community 45 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 46 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 47 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 48 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

## Knowledge Gaps
- **11 isolated node(s):** `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder`, `Protected Root` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 333 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `finish` to `code`, `review`, `publish`, `check`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.07105538140020899 - nodes in this community are weakly interconnected._
- **Why does `Domain Glossary (CONTEXT.md)` connect `upload.svelte.ts` to `getAccessLevel`, `Architecture & Design Docs`, `architecture.md`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.05603864734299517 - nodes in this community are weakly interconnected._