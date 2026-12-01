# Graph Report - zt  (2026-12-01)

## Corpus Check
- 92 files · ~32,282 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 564 nodes · 1188 edges · 35 communities (25 shown, 10 thin omitted)
- Extraction: 82% EXTRACTED · 18% INFERRED · 0% AMBIGUOUS · INFERRED: 218 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `fb5236fc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- disk-space.ts
- hooks.server.ts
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
- cloud/+page.svelte
- Conventions
- Drizzle Kit Config
- open-questions.md
- Root Layout & Favicon
- Architecture
- HelpOverlay.svelte
- ListPane.svelte
- globals
- @sveltejs/adapter-node
- Svelte Logo Asset
- @eslint/js
- no-access/+page.svelte
- DiskGauge.svelte

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 25 edges
3. ``src/lib/server`` - 19 edges
4. `finalizeFile()` - 18 edges
5. `normalizePath()` - 16 edges
6. `7. Non-obvious behavior / gotchas` - 16 edges
7. `UploadManager` - 15 edges
8. `Files` - 15 edges
9. `scripts` - 15 edges
10. `getClient()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Exported library functions` --references--> `FolderPermissionRow`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Exported library functions` --references--> `FolderRow`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Files` --references--> `UploadManager`  [INFERRED]
  context/modules/file-browser-ui.md → src/routes/cloud/files/upload.svelte.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Upload Pipeline Design Points** — architecture_upload_save_pipeline, architecture_uploadid_vs_transferid, architecture_finalize_claim, architecture_streaming_chunk_assembly, architecture_eventsource_close_race, architecture_pause_via_abortcontroller [EXTRACTED 1.00]
- **Identity Trust Model** — docs_adr_0001_tailscale_identity_over_better_auth_decision, docs_adr_0002_admin_dashboard_basic_auth_decision, architecture_tailscale_identity_headers, docs_adr_0001_tailscale_identity_over_better_auth_header_spoofing_risk, architecture_dev_fallback_identity [INFERRED 0.85]
- **Access Control Resolution** — architecture_getaccesslevel_resolution_rules, context_grant, context_general_grant, context_access_level, context_admin, architecture_permission_data_model [INFERRED 0.95]

## Communities (35 total, 10 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.09
Nodes (50): Code patterns, Behavior, Files, Gotchas, Permissions, 6. Conventions and patterns, `src/lib/server`, graphify-out (+42 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (33): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+25 more)

### Community 2 - "format.ts"
Cohesion: 0.19
Nodes (16): 2. Key components and responsibilities, parent, { path, siblings }, cells, percent, savingPercent, { upload }, barCells() (+8 more)

### Community 3 - "Exported library functions"
Cohesion: 0.08
Nodes (49): Upload pipeline (end to end), Decisions, Behavior, Files, Gotchas, Storage (WebDAV), Behavior, Suspected bugs and risks (+41 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (37): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+29 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.14
Nodes (18): Disk space, Files, Gotchas, Admin and grants, Contradictions with ARCHITECTURE.md (trusting code/raw notes), Dead code and unused exports, Open questions, risks, contradictions, 8. Open questions (+10 more)

### Community 6 - "hooks.server.ts"
Cohesion: 0.13
Nodes (19): Auth and identity, Behavior, Files, Gotchas, 2. Key components and responsibilities, Config and tooling, Hook and types, Routes (server files) (+11 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.13
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "ESLint & Svelte Config"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, eslint-plugin-svelte@^3.14.0, @sveltejs/vite-plugin-svelte@^6.2.4, typescript-eslint@^8.54.0, eslint (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, drizzle-orm@^0.45.1, @iconify/json@^2.2.498, prettier@^3.8.1, prettier-plugin-tailwindcss@^0.7.2, svelte@^5.51.0, @sveltejs/kit@^2.50.2, @tailwindcss/typography@^0.5.19 (+9 more)

### Community 10 - "package.json"
Cohesion: 0.13
Nodes (14): prettier-plugin-svelte@^3.4.1, sass-embedded@^1.98.0, svelte-check@^4.3.6, tailwindcss@^4.1.18, @types/node@^22, name, private, type (+6 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "UploadManager"
Cohesion: 0.06
Nodes (30): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Files, Gotchas (+22 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "Vite & SvelteKit Build"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.25
Nodes (6): webdav, canEdit, {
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
	}

### Community 17 - "Runtime Dependencies"
Cohesion: 0.25
Nodes (8): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, webdav@^5.9.0, html2canvas, postgres, unplugin-icons

### Community 18 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 20 - "Conventions"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 22 - "open-questions.md"
Cohesion: 0.07
Nodes (25): volumes, pgdata, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Admin dashboard, Behavior (+17 more)

### Community 24 - "Architecture"
Cohesion: 0.33
Nodes (6): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes

### Community 25 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 26 - "ListPane.svelte"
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

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.15
Nodes (8): cells, error, percent, space, status, { accessLevel }, hints, {
		mode,
		position,
		canEdit
	}

## Knowledge Gaps
- **11 isolated node(s):** `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder`, `Protected Root` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 216 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Domain Glossary (CONTEXT.md)` connect `open-questions.md` to `Architecture & Design Docs`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.09137529137529138 - nodes in this community are weakly interconnected._
- **Why does `Cloud Drive Architecture` connect `Architecture & Design Docs` to `open-questions.md`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.06090808416389812 - nodes in this community are weakly interconnected._