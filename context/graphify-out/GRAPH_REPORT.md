# Graph Report - zt  (2026-12-04)

## Corpus Check
- 96 files · ~35,916 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 610 nodes · 1360 edges · 42 communities (32 shown, 10 thin omitted)
- Extraction: 82% EXTRACTED · 18% INFERRED · 0% AMBIGUOUS · INFERRED: 241 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `1e428d4c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Architecture & Design Docs
- format.ts
- Exported library functions
- File Browser Page
- disk-space.ts
- upload.svelte.ts
- Admin Page & Folder Modal
- conventions.md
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
- ListPane.svelte
- domain.md
- Codebase context
- siblings.test.ts
- Svelte Logo Asset
- Survey (Phase 1)
- dependencies
- Architecture
- File browser UI
- Admin dashboard
- DiskGauge.svelte
- Database
- Codebase context
- eslint-config-prettier
- eslint-plugin-svelte
- globals
- @sveltejs/vite-plugin-svelte

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 31 edges
2. `getAccessLevel()` - 30 edges
3. ``src/lib/server`` - 19 edges
4. `Files` - 18 edges
5. `finalizeFile()` - 17 edges
6. `normalizePath()` - 16 edges
7. `7. Non-obvious behavior / gotchas` - 16 edges
8. `scripts` - 15 edges
9. `UploadManager` - 15 edges
10. `prepareDownload()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas` --references--> `getFreshDiskSpace()`  [INFERRED]
  context/modules/disk-space.md → src/lib/server/disk-space.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `Files` --references--> `UploadManager`  [INFERRED]
  context/modules/file-browser-ui.md → src/routes/cloud/files/upload.svelte.ts
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `Gotchas` --references--> `getAccessToken()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts

## Import Cycles
- None detected.

## Communities (42 total, 10 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.08
Nodes (65): Code patterns, Behavior, Files, Gotchas, Permissions, Gotchas, Admin and grants, Config and docs (+57 more)

### Community 1 - "Architecture & Design Docs"
Cohesion: 0.06
Nodes (33): Cloud Drive Architecture, Dead better-auth Leftovers (#3), Unconditional Dev-Fallback Identity (#2), Disk Space df Poller, Known Gaps, Miller Columns File Browser (/cloud/files), Upload Path-Traversal Guard, folder / folder_permission Data Model (+25 more)

### Community 2 - "format.ts"
Cohesion: 0.14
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
		ondownload,
		ondelete,
		oncancel,
		onclose
	}, imgFailed, isDir, {
		count,
		bytes,
		confirming,
		canEdit,
		ondownload,
		oncancel,
		ondelete
	} (+13 more)

### Community 3 - "Exported library functions"
Cohesion: 0.07
Nodes (51): Upload pipeline (end to end), Decisions, Behavior, Files, Storage (WebDAV), Behavior, 3. Public interfaces, Exported library functions (+43 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (39): access, anchor, askDelete(), canEdit, confirmDelete(), confirming, copied, copyLink() (+31 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 6 - "upload.svelte.ts"
Cohesion: 0.19
Nodes (12): Files, Gotchas, Interfaces, Upload pipeline, 4. Data models, In-memory state (per Node process, lost on restart), Postgres (Drizzle, `src/lib/server/db/schema.ts`; migration `drizzle/0000_rich_dust.sql`), 3. Public interfaces (+4 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "conventions.md"
Cohesion: 0.14
Nodes (12): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, @eslint/js@^9.39.2, @sveltejs/adapter-node@^5.5.2, typescript-eslint@^8.54.0, eslint, @eslint/compat (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, prettier@^3.8.1, svelte@^5.51.0, svelte-check@^4.3.6, @sveltejs/kit@^2.50.2, @types/bun@^1.4.2 (+9 more)

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "hooks.server.ts"
Cohesion: 0.12
Nodes (20): Auth and identity, Behavior, Files, Gotchas, 2. Key components and responsibilities, Config and tooling, Hook and types, Routes (server files) (+12 more)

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
Nodes (14): @iconify/json@^2.2.498, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, tailwindcss@^4.1.18, name, private, type (+6 more)

### Community 18 - "download/+server.ts"
Cohesion: 0.10
Nodes (17): RFC-5987, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup() (+9 more)

### Community 19 - "routes/+page.svelte"
Cohesion: 0.12
Nodes (8): { accessLevel }, { canEdit, onclose }, closeBtn, keys, hints, {
		mode,
		position,
		canEdit
	}, { data }, {data}

### Community 20 - "5. Dependencies in and out"
Cohesion: 0.50
Nodes (4): 5. Dependencies in and out, Calls into the slice, Calls out, Environment variable names

### Community 22 - "lib/index.ts"
Cohesion: 0.20
Nodes (9): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice, afterDelete() (+1 more)

### Community 25 - "ListPane.svelte"
Cohesion: 0.25
Nodes (5): webdav@^5.9.0, webdav, click(), isNarrow(), {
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

### Community 26 - "domain.md"
Cohesion: 0.29
Nodes (5): Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Domain Docs Agent Guide

### Community 28 - "siblings.test.ts"
Cohesion: 0.29
Nodes (3): Entry, Sibling, current

### Community 30 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 31 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, unplugin-icons@^23.0.1, html2canvas, postgres, unplugin-icons

### Community 32 - "Architecture"
Cohesion: 0.33
Nodes (6): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes

### Community 33 - "File browser UI"
Cohesion: 0.33
Nodes (6): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model

### Community 34 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 35 - "DiskGauge.svelte"
Cohesion: 0.25
Nodes (5): cells, error, percent, space, status

### Community 36 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 37 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)`, `WebDAV Storage Backend`, `Personal Folder` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 229 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Domain Glossary (CONTEXT.md)` connect `domain.md` to `Architecture & Design Docs`, `routes/+page.svelte`, `upload.svelte.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `Exported library functions` (e.g. with `assemble()` and `claimFinalize()`) actually correct?**
  _`Exported library functions` has 30 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Miller Mockup Component (DCLogic)`, `SvelteKit HTML Shell (app.html)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.07879746835443038 - nodes in this community are weakly interconnected._
- **Why does `Cloud Drive Architecture` connect `Architecture & Design Docs` to `domain.md`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `Architecture & Design Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.06090808416389812 - nodes in this community are weakly interconnected._