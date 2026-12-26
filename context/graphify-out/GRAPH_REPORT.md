# Graph Report - zt  (2026-12-26)

## Corpus Check
- 131 files · ~58,917 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 4, .woff2 3, .scss 2)

## Summary
- 1204 nodes · 2239 edges · 73 communities (61 shown, 12 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 233 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `91fe4d57`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Files
- Grant
- format.ts
- model.test.ts
- File Browser Page
- soclaas-queue.yml
- HelpOverlay.svelte
- Admin Page & Folder Modal
- conventions.md
- devDependencies
- ListPane.svelte
- npm Scripts
- Postgres Compose Service
- disk-space.ts
- TypeScript Config
- vite.config.ts
- PreviewPane.svelte
- package.json
- eslint
- manifest.json
- webdav.ts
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
- @sveltejs/kit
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
- permissions.ts
- resolveAccessLevel
- folder-modal.svelte
- path-security.test.ts
- fixtures.ts
- access-resolution.ts
- siblings.test.ts
- Database
- drizzle-kit
- Domain
- StatusBar.svelte
- Accordion.svelte
- Sheet.svelte
- Sidebar.svelte
- upload.svelte.ts
- @eslint/compat
- Codebase context
- cabinetHref
- eslint
- eslint-plugin-svelte
- workflow_call
- env
- svelte
- soclaas-round.yml
- storage-webdav.md
- typescript-eslint
- typescript@^5.9.3
- Handoff: file cabinet (v19)
- DiskGauge.svelte

## God Nodes (most connected - your core abstractions)
1. `Exported library functions` - 26 edges
2. `getAccessLevel()` - 25 edges
3. `Files` - 19 edges
4. `resolveAccessLevel()` - 18 edges
5. `finalizeFile()` - 17 edges
6. `@sveltejs/kit` - 17 edges
7. `UploadManager` - 16 edges
8. `env` - 16 edges
9. `normalizePath()` - 15 edges
10. `prepareDownload()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `8. Open questions` --references--> `listGeneralViewOnlyFolders()`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Files` --references--> `del()`  [INFERRED]
  context/modules/storage-webdav.md → src/lib/server/bulk-delete.test.ts
- `Admin and grants` --references--> `isAdmin()`  [INFERRED]
  context/open-questions.md → src/lib/server/access-resolution.ts
- `Business rules` --references--> `getAccessLevel()`  [INFERRED]
  context/domain.md → src/lib/server/permissions.ts
- `Config and docs` --references--> `getAccessLevel()`  [INFERRED]
  context/open-questions.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (73 total, 12 thin omitted)

### Community 0 - "Files"
Cohesion: 0.25
Nodes (19): Code patterns, Files, 6. Conventions and patterns, `src/lib/server`, approveFolderRequest(), normalizePath(), validateFolderName(), validateFolderPath() (+11 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "format.ts"
Cohesion: 0.15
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

### Community 3 - "model.test.ts"
Cohesion: 0.09
Nodes (27): The code, move(), holdsSelected, {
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
		ticked: drawerTicked,
		filed,
		onfiled
	}, part, placed, Bay, buildCabinet() (+19 more)

### Community 4 - "File Browser Page"
Cohesion: 0.06
Nodes (42): 7. Non-obvious behavior / gotchas, access, afterDelete(), anchor, askDelete(), canEdit, confirmDelete(), confirming (+34 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 7 - "Admin Page & Folder Modal"
Cohesion: 0.12
Nodes (7): { data, form }, pending, { data, params }, { children }, leaving, { children }, { data, params }

### Community 8 - "conventions.md"
Cohesion: 0.13
Nodes (12): gitignorePath, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, eslint-config-prettier, @eslint/js (+4 more)

### Community 9 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, drizzle-orm@^0.45.1, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, prettier-plugin-tailwindcss@^0.7.2, sass-embedded@^1.98.0, svelte-check@^4.3.6, @sveltejs/kit@^2.50.2 (+9 more)

### Community 10 - "ListPane.svelte"
Cohesion: 0.29
Nodes (4): webdav, click(), isNarrow(), {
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

### Community 13 - "disk-space.ts"
Cohesion: 0.18
Nodes (12): Auth and identity, Behavior, Files, Gotchas, Hook and types, App, Locals, handle() (+4 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "vite.config.ts"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "package.json"
Cohesion: 0.13
Nodes (16): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, client-zip@2.5.1, @types/bun@^1.4.2, @types/node@^22, name (+8 more)

### Community 18 - "eslint"
Cohesion: 0.10
Nodes (18): RFC-5987, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup() (+10 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "webdav.ts"
Cohesion: 0.19
Nodes (19): Behavior, Files, Storage (WebDAV), Resolved (path security fixes, 2026-12-04), Suspected bugs and risks, 7. Non-obvious behavior / gotchas, graphify-out, denyFolderRequest() (+11 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.04
Nodes (49): active, bays, byBay, cabinet, camera, coming, dialog, dialogLabel (+41 more)

### Community 22 - "7. Non-obvious behavior / gotchas"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 24 - "Exported library functions"
Cohesion: 0.09
Nodes (39): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes, Upload pipeline (end to end), Decisions, Behavior (+31 more)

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
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 31 - "@sveltejs/kit"
Cohesion: 0.08
Nodes (29): Disk space, Files, Gotchas, @sveltejs/kit, Entry, IndexFolder, grantsOf, list() (+21 more)

### Community 32 - "inputs"
Cohesion: 0.15
Nodes (13): required, type, body, issue, round, title, required, type (+5 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.29
Nodes (4): CLAUDE.md Agent Instructions, Domain Docs Agent Guide, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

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
Cohesion: 0.10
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

### Community 44 - "permissions.ts"
Cohesion: 0.20
Nodes (11): Domain Glossary (CONTEXT.md), README, drizzle-orm, client, db, folder, folderPermission, folderRequest (+3 more)

### Community 45 - "resolveAccessLevel"
Cohesion: 0.22
Nodes (19): Request flow, Behavior, Gotchas, Permissions, Gotchas, isAdmin(), resolveAccessLevel(), isSafePath() (+11 more)

### Community 46 - "folder-modal.svelte"
Cohesion: 0.22
Nodes (8): canCreate, clientError, dialog, error, input, name, serverError, { showModal = $bindable(), path }

### Community 47 - "path-security.test.ts"
Cohesion: 0.36
Nodes (3): hasRawSeparator(), isValidItemName(), resolveUploadPath()

### Community 48 - "fixtures.ts"
Cohesion: 0.10
Nodes (21): hash(), EDGE, fixtureEntries(), entry(), fixtureIndex(), index(), kids(), modified() (+13 more)

### Community 49 - "access-resolution.ts"
Cohesion: 0.29
Nodes (5): ADR-0002, ACCESS_RANK, ADMIN_LOGINS, LoadedGrant, pathCovers()

### Community 50 - "siblings.test.ts"
Cohesion: 0.33
Nodes (3): Entry, Sibling, current

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 53 - "Domain"
Cohesion: 0.67
Nodes (3): Business rules, Domain, Glossary (summary)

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
Nodes (15): binding(), stagger(), at, cls, column, crumbs, date(), deal() (+7 more)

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
		onopendir,
		ondrawer,
		onscrollto,
		onjump,
		onupload,
		onuploadfolder,
		onnewfolder,
		opened,
		coming,
		trail,
		seen,
		selecting,
		isPicked,
		isDrawerPicked,
		target,
		onselect,
		ontool
	}, q (+5 more)

### Community 58 - "upload.svelte.ts"
Cohesion: 0.06
Nodes (36): Behavior, Data and actions, File browser UI, Files, Gotchas, Keyboard model, Files, Gotchas (+28 more)

### Community 60 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 61 - "cabinetHref"
Cohesion: 0.19
Nodes (19): back(), below(), cancelOpening(), changed(), close(), drawerHref(), dropSelected(), flick() (+11 more)

### Community 64 - "workflow_call"
Cohesion: 0.25
Nodes (8): required, on, workflow_call, CLAUDE_CODE_OAUTH_TOKEN, SOCLAAS_API_KEY, required, outputs, secrets

### Community 65 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 67 - "soclaas-round.yml"
Cohesion: 0.29
Nodes (6): defaults, run, jobs, name, permissions, shell

### Community 68 - "storage-webdav.md"
Cohesion: 0.21
Nodes (9): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), basename(), deleteManyItems(), storage() (+1 more)

### Community 72 - "Handoff: file cabinet (v19)"
Cohesion: 0.22
Nodes (8): Decisions from the owner, Finish, Handoff: file cabinet (v19), Known gaps, Real data, read-only: what exists, Run it, Where things stand, cabinetFor()

### Community 73 - "DiskGauge.svelte"
Cohesion: 0.22
Nodes (6): cells, error, percent, space, status, { accessLevel }

## Knowledge Gaps
- **13 isolated node(s):** `RFC-5987`, `ADR-0002`, `Access Level`, `Folder`, `Personal Folder` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 582 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `publish`, `check`, `finish`, `code`, `review`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `ADR-0002`, `Access Level` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1455026455026455 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `round1` to `decide.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `model.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0946969696969697 - nodes in this community are weakly interconnected._