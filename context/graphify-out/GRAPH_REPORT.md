# Graph Report - zt  (2026-12-25)

## Corpus Check
- 131 files · ~57,268 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 4, .woff2 3, .scss 2)

## Summary
- 1192 nodes · 2210 edges · 79 communities (62 shown, 17 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 233 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `ecab9b9b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getAccessLevel
- Grant
- format.ts
- DiskGauge.svelte
- File Browser Page
- soclaas-queue.yml
- cloud/+page.svelte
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
- manifest.json
- typescript-eslint
- Cabinet.svelte
- 7. Non-obvious behavior / gotchas
- Root Layout & Favicon
- Exported library functions
- round1
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- Survey (Phase 1)
- cabinet-index.ts
- inputs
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
- Architecture
- Database
- Codebase context
- Open questions, risks, contradictions
- fixtures.ts
- model.ts
- architecture.md
- soclaas.yml
- drizzle-kit
- eslint
- prettier-plugin-tailwindcss@^0.7.2
- Accordion.svelte
- Sheet.svelte
- Sidebar.svelte
- UploadManager
- Server-side slice (hooks, $lib, server routes, config)
- model.test.ts
- cabinetHref
- Handoff: file cabinet (v19)
- opencode.json
- workflow_call
- env
- UI / client-side slice
- soclaas-round.yml
- pick
- flick
- HelpOverlay.svelte
- app.d.ts
- StatusBar.svelte
- client-zip
- eslint-config-prettier
- @eslint/js
- prettier-plugin-svelte@^3.4.1
- @types/bun@^1.4.2
- typescript@^5.9.3

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 26 edges
2. `getAccessLevel()` - 25 edges
3. `Files` - 19 edges
4. `resolveAccessLevel()` - 18 edges
5. `finalizeFile()` - 17 edges
6. `@sveltejs/kit` - 17 edges
7. `env` - 16 edges
8. `UploadManager` - 16 edges
9. `isSafePath()` - 15 edges
10. `normalizePath()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Where things stand` --references--> `moveItem()`  [INFERRED]
  docs/handoff-file-cabinet.md → src/lib/webdav.ts
- `Files` --references--> `del()`  [INFERRED]
  context/modules/storage-webdav.md → src/lib/server/bulk-delete.test.ts
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `Admin and grants` --references--> `isAdmin()`  [INFERRED]
  context/open-questions.md → src/lib/server/access-resolution.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (79 total, 17 thin omitted)

### Community 0 - "getAccessLevel"
Cohesion: 0.06
Nodes (66): Request flow, Code patterns, Behavior, Files, Gotchas, Permissions, Gotchas, Resolved (path security fixes, 2026-12-04) (+58 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "format.ts"
Cohesion: 0.14
Nodes (22): 2. Key components and responsibilities, webdav, parent, { path, siblings }, canEdit, {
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
	}, imgFailed, isDir (+14 more)

### Community 3 - "DiskGauge.svelte"
Cohesion: 0.22
Nodes (6): cells, error, percent, space, status, { accessLevel }

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (42): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+34 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.08
Nodes (15): { data, form }, pending, { data, params }, canCreate, clientError, dialog, error, input (+7 more)

### Community 8 - "conventions.md"
Cohesion: 0.14
Nodes (12): gitignorePath, @eslint/compat@^2.0.2, eslint-plugin-svelte@^3.14.0, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, @eslint/compat, eslint-plugin-svelte (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, drizzle-orm@^0.45.1, prettier@^3.8.1, sass-embedded@^1.98.0, svelte@^5.51.0, svelte-check@^4.3.6, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18 (+7 more)

### Community 10 - "PreviewPane.svelte"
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

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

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
Cohesion: 0.18
Nodes (12): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, @tailwindcss/typography@^0.5.19, name, private, type (+4 more)

### Community 18 - "eslint"
Cohesion: 0.12
Nodes (14): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), visit() (+6 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (38): active, bays, byBay, cabinet, camera, dialog, dialogLabel, dialogScale (+30 more)

### Community 22 - "7. Non-obvious behavior / gotchas"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 24 - "Exported library functions"
Cohesion: 0.06
Nodes (63): Upload pipeline (end to end), Decisions, Behavior, Files, Storage (WebDAV), Behavior, Files, Gotchas (+55 more)

### Community 25 - "round1"
Cohesion: 0.06
Nodes (50): GH_TOKEN, OWNER, outputs, permissions, runs-on, steps, jobs, gate (+42 more)

### Community 26 - "decide.ts"
Cohesion: 0.09
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, Change, Finding (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.20
Nodes (10): x-test-1, apiKey, baseURL, provider, soclaas, models, name, npm (+2 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 31 - "cabinet-index.ts"
Cohesion: 0.09
Nodes (27): Disk space, Files, Gotchas, Entry, IndexFolder, list(), requireAccess(), byName() (+19 more)

### Community 32 - "inputs"
Cohesion: 0.15
Nodes (13): required, type, body, issue, round, title, required, type (+5 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.18
Nodes (7): CLAUDE.md Agent Instructions, Business rules, Domain, Glossary (summary), Domain Docs Agent Guide, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

### Community 34 - "publish"
Cohesion: 0.33
Nodes (6): publish, sha, if, needs, outputs, runs-on

### Community 36 - "finish"
Cohesion: 0.33
Nodes (7): permissions, permissions, contents, issues, pull-requests, permissions, permissions

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "finish"
Cohesion: 0.29
Nodes (7): if, needs, outputs, runs-on, finish, result, value

### Community 41 - "Actions.svelte"
Cohesion: 0.11
Nodes (28): Actions and select mode: what exists, Ask, ask, busy, Change, count(), create(), {
		demo,
		onchange,
		children
	} (+20 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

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

### Community 47 - "Open questions, risks, contradictions"
Cohesion: 0.22
Nodes (9): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), basename(), deleteManyItems(), storage() (+1 more)

### Community 48 - "fixtures.ts"
Cohesion: 0.17
Nodes (19): hash(), IndexDrawer, EDGE, fixtureEntries(), entry(), fixtureIndex(), index(), kids() (+11 more)

### Community 49 - "model.ts"
Cohesion: 0.13
Nodes (17): holdsSelected, {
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
		filed,
		onfiled
	}, part, placed, Bay, binding(), buildCabinet(), file() (+9 more)

### Community 50 - "architecture.md"
Cohesion: 0.22
Nodes (4): volumes, pgdata, Domain Glossary (CONTEXT.md), README

### Community 51 - "soclaas.yml"
Cohesion: 0.12
Nodes (15): defaults, run, env, N, issue, description, required, type (+7 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.14
Nodes (13): art, at, {
		folder,
		picked,
		onopen,
		onback
	}, AccordionGeometry, ACCORDIONS, Box, lifted, page (+5 more)

### Community 56 - "Sheet.svelte"
Cohesion: 0.14
Nodes (14): stagger(), at, cls, column, crumbs, date(), deal(), depth (+6 more)

### Community 57 - "Sidebar.svelte"
Cohesion: 0.20
Nodes (13): date(), groups, hold(), jump(), letterOf(), lineTo(), {
		name,
		path,
		bays,
		folders,
		active,
		selected,
		hovered,
		filter = $bindable(),
		canEdit,
		usage,
		onhover,
		onpick,
		onopen,
		onopensub,
		ondrawer,
		onscrollto,
		onjump,
		onupload,
		onuploadfolder,
		onnewfolder,
		selecting,
		isPicked,
		target,
		onselect,
		ontool
	}, q (+5 more)

### Community 58 - "UploadManager"
Cohesion: 0.17
Nodes (8): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, picked(), UploadManager

### Community 59 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.15
Nodes (12): 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out, Calls into the slice, Calls out, Config and tooling, Environment variable names (+4 more)

### Community 60 - "model.test.ts"
Cohesion: 0.21
Nodes (10): The code, move(), CabinetIndex, canMoveInto(), Contents, fileKind(), flattenLabel(), moveTargets() (+2 more)

### Community 61 - "cabinetHref"
Cohesion: 0.30
Nodes (11): back(), below(), changed(), close(), drawerHref(), goDrawer(), onwheel(), openInside() (+3 more)

### Community 62 - "Handoff: file cabinet (v19)"
Cohesion: 0.22
Nodes (8): Decisions from the owner, Finish, Handoff: file cabinet (v19), Known gaps, Real data, read-only: what exists, Run it, Where things stand, cabinetFor()

### Community 63 - "opencode.json"
Cohesion: 0.22
Nodes (8): autoupdate, model, permission, bash, edit, webfetch, $schema, share

### Community 64 - "workflow_call"
Cohesion: 0.25
Nodes (8): required, on, workflow_call, CLAUDE_CODE_OAUTH_TOKEN, SOCLAAS_API_KEY, required, outputs, secrets

### Community 65 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 66 - "UI / client-side slice"
Cohesion: 0.29
Nodes (6): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 8. Open questions, UI / client-side slice

### Community 67 - "soclaas-round.yml"
Cohesion: 0.29
Nodes (6): defaults, run, jobs, name, permissions, shell

### Community 68 - "pick"
Cohesion: 0.40
Nodes (5): itemOf(), openFolder(), pick(), pickAll(), toggle()

### Community 69 - "flick"
Cohesion: 0.50
Nodes (4): flick(), focusFolder(), onkeydown(), stopSelecting()

### Community 70 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

## Knowledge Gaps
- **13 isolated node(s):** `ADR-0002`, `RFC-5987`, `README`, `Access Level`, `Folder` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 576 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `publish`, `check`, `finish`, `code`, `review`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `RFC-5987`, `README` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getAccessLevel` be split into smaller, more focused modules?**
  _Cohesion score 0.06080370292446876 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `round1` to `soclaas.yml`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._