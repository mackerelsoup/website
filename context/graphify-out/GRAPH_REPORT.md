# Graph Report - website  (2026-12-04)

## Corpus Check
- 93 files · ~33,285 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 574 nodes · 1255 edges · 32 communities (22 shown, 10 thin omitted)
- Extraction: 81% EXTRACTED · 19% INFERRED · 0% AMBIGUOUS · INFERRED: 236 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `587ee455`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- open-questions.md
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- conventions.md
- Admin Page & Folder Modal
- ESLint & Svelte Config
- devDependencies
- svelte-check@^4.3.6
- npm Scripts
- Postgres Compose Service
- architecture.md
- TypeScript Config
- Vite & SvelteKit Build
- Conventions
- package.json
- webdav.ts
- file-browser-ui.md
- Server-side slice (hooks, $lib, server routes, config)
- Drizzle Kit Config
- UI / client-side slice
- Root Layout & Favicon
- UploadManager
- @eslint/compat
- @sveltejs/adapter-node
- @tailwindcss/typography@^0.5.19
- @types/node@^22
- Svelte Logo Asset
- @eslint/js
- DiskGauge.svelte

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 28 edges
3. ``src/lib/server`` - 19 edges
4. `Files` - 18 edges
5. `finalizeFile()` - 17 edges
6. `normalizePath()` - 16 edges
7. `7. Non-obvious behavior / gotchas` - 16 edges
8. `UploadManager` - 15 edges
9. `scripts` - 15 edges
10. `getClient()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Files` --references--> `UploadManager`  [INFERRED]
  context/modules/upload-pipeline.md → src/routes/cloud/files/upload.svelte.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Upload Pipeline Design Points** — architecture_upload_save_pipeline, architecture_uploadid_vs_transferid, architecture_finalize_claim, architecture_streaming_chunk_assembly, architecture_eventsource_close_race, architecture_pause_via_abortcontroller [EXTRACTED 1.00]
- **Identity Trust Model** — docs_adr_0001_tailscale_identity_over_better_auth_decision, docs_adr_0002_admin_dashboard_basic_auth_decision, architecture_tailscale_identity_headers, docs_adr_0001_tailscale_identity_over_better_auth_header_spoofing_risk, architecture_dev_fallback_identity [INFERRED 0.85]
- **Access Control Resolution** — architecture_getaccesslevel_resolution_rules, context_grant, context_general_grant, context_access_level, context_admin, architecture_permission_data_model [INFERRED 0.95]

## Communities (32 total, 10 thin omitted)

### Community 0 - "open-questions.md"
Cohesion: 0.07
Nodes (59): Request flow, Code patterns, Behavior, Files, Gotchas, Permissions, Gotchas, Resolved (path security fixes, 2026-12-04) (+51 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (33): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+25 more)

### Community 2 - "format.ts"
Cohesion: 0.13
Nodes (21): 2. Key components and responsibilities, parent, { path, siblings }, canEdit, {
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
	} (+13 more)

### Community 3 - "Exported library functions"
Cohesion: 0.09
Nodes (46): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes, Upload pipeline (end to end), Decisions, Behavior (+38 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (37): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+29 more)

### Community 5 - "conventions.md"
Cohesion: 0.10
Nodes (25): Admin dashboard, Behavior, Files, Gotchas, Interfaces, Disk space, Files, Gotchas (+17 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.10
Nodes (13): { data, form }, pending, click(), isNarrow(), {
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
	}, canCreate, clientError, dialog (+5 more)

### Community 8 - "ESLint & Svelte Config"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, eslint-config-prettier@^10.1.8, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/vite-plugin-svelte@^6.2.4, typescript-eslint@^8.54.0, eslint (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, drizzle-orm@^0.45.1, @iconify/json@^2.2.498, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, svelte@^5.51.0, @sveltejs/kit@^2.50.2 (+11 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "architecture.md"
Cohesion: 0.05
Nodes (45): volumes, pgdata, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Auth and identity, Behavior (+37 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "Conventions"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "package.json"
Cohesion: 0.16
Nodes (15): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, webdav@^5.9.0, sass-embedded@^1.98.0, name, private (+7 more)

### Community 18 - "webdav.ts"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 19 - "file-browser-ui.md"
Cohesion: 0.12
Nodes (7): { canEdit, onclose }, closeBtn, keys, hints, {
		mode,
		position,
		canEdit
	}, { data }, {data}

### Community 20 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.12
Nodes (15): 1. Purpose of the slice, 2. Key components and responsibilities, 3. Public interfaces, 4. Data models, 5. Dependencies in and out, Calls into the slice, Calls out, Config and tooling (+7 more)

### Community 22 - "UI / client-side slice"
Cohesion: 0.29
Nodes (6): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 8. Open questions, UI / client-side slice

### Community 24 - "UploadManager"
Cohesion: 0.17
Nodes (8): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Config and docs, UploadManager

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.20
Nodes (6): cells, error, percent, space, status, { accessLevel }

## Knowledge Gaps
- **11 isolated node(s):** `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder`, `Protected Root` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Domain Glossary (CONTEXT.md)` connect `architecture.md` to `Architecture & Design Docs`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `open-questions.md` be split into smaller, more focused modules?**
  _Cohesion score 0.07359781121751026 - nodes in this community are weakly interconnected._
- **Why does `Cloud Drive Architecture` connect `Architecture & Design Docs` to `architecture.md`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.06090808416389812 - nodes in this community are weakly interconnected._