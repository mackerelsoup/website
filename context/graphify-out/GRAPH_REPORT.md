# Graph Report - zt  (2026-12-06)

## Corpus Check
- 102 files · ~37,006 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .lock 1)

## Summary
- 791 nodes · 1540 edges · 46 communities (37 shown, 9 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 201 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `e79e76b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Grant
- format.ts
- permissions.ts
- File Browser Page
- disk-space.ts
- env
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
- eslint
- @eslint/compat
- typescript-eslint
- eslint-config-prettier
- Root Layout & Favicon
- upload.svelte.ts
- round1
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- steps
- workflow_call
- CLAUDE.md Agent Instructions
- Survey (Phase 1)
- SvelteKit HTML Shell (app.html)
- finish
- env
- robots.txt Allow-All Crawling
- check
- soclaas-round.yml
- Exported library functions
- code
- review
- Admin dashboard
- DiskGauge.svelte
- drizzle-kit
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
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `Files` --references--> `handle()`  [INFERRED]
  context/modules/auth-and-identity.md → src/hooks.server.ts
- `Resolved (path security fixes, 2026-12-04)` --references--> `isValidTransferId()`  [INFERRED]
  context/open-questions.md → src/lib/server/chunk-transfer.ts
- `Code patterns` --references--> `createChunkTransfer()`  [INFERRED]
  context/conventions.md → src/lib/server/chunk-transfer.ts

## Import Cycles
- None detected.

## Communities (46 total, 9 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.06
Nodes (62): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Request flow, Routes, Code patterns, Behavior (+54 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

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

### Community 3 - "permissions.ts"
Cohesion: 0.06
Nodes (39): Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Database, Files, Gotchas, Tables (+31 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (42): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+34 more)

### Community 5 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 6 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (10): { data, form }, pending, canCreate, clientError, dialog, error, input, name (+2 more)

### Community 8 - "conventions.md"
Cohesion: 0.14
Nodes (12): gitignorePath, eslint@^9.39.2, @eslint/js@^9.39.2, eslint-plugin-svelte@^3.14.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, eslint, @eslint/js (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, prettier@^3.8.1, sass-embedded@^1.98.0, svelte@^5.51.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18 (+9 more)

### Community 10 - "PreviewPane.svelte"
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

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.15
Nodes (12): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+4 more)

### Community 13 - "hooks.server.ts"
Cohesion: 0.15
Nodes (15): Auth and identity, Behavior, Files, Gotchas, 2. Key components and responsibilities, Config and tooling, Hook and types, Routes (server files) (+7 more)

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
Cohesion: 0.11
Nodes (19): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, svelte-check@^4.3.6, @types/node@^22, typescript@^5.9.3 (+11 more)

### Community 18 - "eslint"
Cohesion: 0.12
Nodes (14): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), visit() (+6 more)

### Community 24 - "upload.svelte.ts"
Cohesion: 0.08
Nodes (26): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Files, Gotchas (+18 more)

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

### Community 32 - "workflow_call"
Cohesion: 0.13
Nodes (15): required, outputs, round, on, workflow_call, result, value, required (+7 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.50
Nodes (3): CLAUDE.md Agent Instructions, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

### Community 34 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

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

### Community 41 - "Exported library functions"
Cohesion: 0.08
Nodes (50): Upload pipeline (end to end), Decisions, Behavior, Files, Gotchas, Storage (WebDAV), Behavior, 3. Public interfaces (+42 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 47 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 48 - "DiskGauge.svelte"
Cohesion: 0.25
Nodes (5): cells, error, percent, space, status

## Knowledge Gaps
- **13 isolated node(s):** `ADR-0002`, `RFC-5987`, `Access Level`, `Folder`, `Personal Folder` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 347 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `code`, `review`, `finish`, `check`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `RFC-5987`, `Access Level` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.061175666438824335 - nodes in this community are weakly interconnected._
- **Why does `gate` connect `round1` to `steps`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 26 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 26 INFERRED edges - model-reasoned connections that need verification._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._