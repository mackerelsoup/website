# Graph Report - zt  (2026-12-01)

## Corpus Check
- 92 files · ~32,282 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 564 nodes · 1228 edges · 34 communities (27 shown, 7 thin omitted)
- Extraction: 82% EXTRACTED · 18% INFERRED · 0% AMBIGUOUS · INFERRED: 220 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `a8ba3a85`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- disk-space.ts
- Server-side slice (hooks, $lib, server routes, config)
- Admin Page & Folder Modal
- ESLint & Svelte Config
- devDependencies
- package.json
- npm Scripts
- Postgres Compose Service
- UploadManager
- TypeScript Config
- Vite & SvelteKit Build
- PreviewPane.svelte
- Runtime Dependencies
- Survey (Phase 1)
- file-browser-ui.md
- Conventions
- Drizzle Kit Config
- open-questions.md
- Root Layout & Favicon
- Architecture
- Admin dashboard
- ESLint Svelte Plugin
- Database
- eslint-config-prettier
- Svelte Logo Asset
- Codebase context
- @eslint/js
- typescript-eslint
- DiskGauge.svelte

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 25 edges
3. ``src/lib/server`` - 19 edges
4. `finalizeFile()` - 18 edges
5. `normalizePath()` - 16 edges
6. `7. Non-obvious behavior / gotchas` - 16 edges
7. `scripts` - 15 edges
8. `UploadManager` - 15 edges
9. `Files` - 15 edges
10. `getClient()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Hook and types` --references--> `getAccessToken()`  [INFERRED]
  context/_raw/server.md → src/hooks.server.ts
- `Files` --references--> `handle()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Exported library functions` --references--> `createChunkTransfer()`  [INFERRED]
  context/_raw/server.md → src/lib/server/chunk-transfer.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Upload Pipeline Design Points** — architecture_upload_save_pipeline, architecture_uploadid_vs_transferid, architecture_finalize_claim, architecture_streaming_chunk_assembly, architecture_eventsource_close_race, architecture_pause_via_abortcontroller [EXTRACTED 1.00]
- **Identity Trust Model** — docs_adr_0001_tailscale_identity_over_better_auth_decision, docs_adr_0002_admin_dashboard_basic_auth_decision, architecture_tailscale_identity_headers, docs_adr_0001_tailscale_identity_over_better_auth_header_spoofing_risk, architecture_dev_fallback_identity [INFERRED 0.85]
- **Access Control Resolution** — architecture_getaccesslevel_resolution_rules, context_grant, context_general_grant, context_access_level, context_admin, architecture_permission_data_model [INFERRED 0.95]

## Communities (34 total, 7 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.10
Nodes (38): Code patterns, Business rules, Domain, Glossary (summary), Behavior, Files, Gotchas, Permissions (+30 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (34): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+26 more)

### Community 2 - "format.ts"
Cohesion: 0.24
Nodes (14): 2. Key components and responsibilities, cells, percent, savingPercent, { upload }, barCells(), formatBytes(), formatDuration() (+6 more)

### Community 3 - "Exported library functions"
Cohesion: 0.08
Nodes (51): Upload pipeline (end to end), Decisions, Behavior, Files, Gotchas, Storage (WebDAV), Behavior, Suspected bugs and risks (+43 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (37): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+29 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.12
Nodes (20): Auth and identity, Behavior, Gotchas, Disk space, Files, Gotchas, Admin and grants, Config and docs (+12 more)

### Community 6 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.11
Nodes (18): 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out, Calls into the slice, Calls out, Config and tooling, Environment variable names (+10 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "ESLint & Svelte Config"
Cohesion: 0.15
Nodes (12): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, eslint, @eslint/compat (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, drizzle-orm@^0.45.1, @iconify/json@^2.2.498, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18 (+9 more)

### Community 10 - "package.json"
Cohesion: 0.13
Nodes (14): prettier@^3.8.1, svelte@^5.51.0, svelte-check@^4.3.6, @tailwindcss/typography@^0.5.19, @types/bun@^1.4.2, name, private, type (+6 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "UploadManager"
Cohesion: 0.08
Nodes (27): Files, Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Files (+19 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.15
Nodes (9): webdav, click(), isNarrow(), {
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
		ondelete,
		oncancelConfirm,
		onclose
	}, imgFailed, isDir (+1 more)

### Community 17 - "Runtime Dependencies"
Cohesion: 0.25
Nodes (8): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, webdav@^5.9.0, html2canvas, postgres, unplugin-icons

### Community 18 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 19 - "file-browser-ui.md"
Cohesion: 0.13
Nodes (8): { canEdit, onclose }, closeBtn, keys, parent, { path, siblings }, hints, {
		mode,
		position,
		canEdit
	}, {data}

### Community 20 - "Conventions"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 22 - "open-questions.md"
Cohesion: 0.09
Nodes (24): volumes, pgdata, Domain Glossary (CONTEXT.md), drizzle-orm, @sveltejs/kit, App, Locals, client (+16 more)

### Community 24 - "Architecture"
Cohesion: 0.33
Nodes (6): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes

### Community 25 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 27 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 30 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.20
Nodes (6): cells, error, percent, space, status, { accessLevel }

## Knowledge Gaps
- **11 isolated node(s):** `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder`, `Protected Root` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 213 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Domain Glossary (CONTEXT.md)` connect `open-questions.md` to `Architecture & Design Docs`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.10202020202020202 - nodes in this community are weakly interconnected._
- **Why does `Cloud Drive Architecture` connect `Architecture & Design Docs` to `open-questions.md`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.05603864734299517 - nodes in this community are weakly interconnected._