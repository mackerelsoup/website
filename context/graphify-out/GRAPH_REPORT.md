# Graph Report - zt  (2026-12-27)

## Corpus Check
- 137 files · ~65,099 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1292 nodes · 2590 edges · 93 communities (81 shown, 12 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 228 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `f18cd99b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Files
- Grant
- UploadLine.svelte
- model.test.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- admin/+page.svelte
- conventions.md
- devDependencies
- .change
- npm Scripts
- Postgres Compose Service
- disk-space.ts
- TypeScript Config
- vite.config.ts
- PreviewPane.svelte
- package.json
- eslint
- manifest.json
- Open questions, risks, contradictions
- Cabinet.svelte
- Admin dashboard
- Root Layout & Favicon
- chunk-transfer.ts
- jobs
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- Domain Docs Agent Guide
- disk-space.ts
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
- download/+server.ts
- Files
- files/+page.server.ts
- Popup.svelte
- cabinet-access.ts
- opencode.json
- Database
- drizzle-kit
- Popup.svelte
- cabinet-index.ts
- Accordion.svelte
- Sheet.svelte
- soclaas.yml
- UploadManager
- round3
- Codebase context
- steps
- workflow_call
- eslint-plugin-svelte
- env
- issues
- Explorer.svelte
- issue
- architecture.md
- with
- Server-side slice (hooks, $lib, server routes, config)
- next
- Handoff: file cabinet and explorer
- dependencies
- soclaas-round.yml
- cloud/+page.svelte
- round2
- File cabinet
- HelpOverlay.svelte
- setActive
- app.d.ts
- Survey (Phase 1)
- changed
- NameInput.svelte
- RequestFolder.svelte
- Architecture
- File browser UI
- back
- addPicks
- drawerItem
- @sveltejs/adapter-node
- @sveltejs/vite-plugin-svelte
- accessOf

## God Nodes (most connected - your core abstractions)
1. `Files` - 37 edges
2. `getAccessLevel()` - 24 edges
3. `Exported library functions` - 24 edges
4. `nameOf()` - 21 edges
5. `Files` - 19 edges
6. `normalizePath()` - 17 edges
7. `finalizeFile()` - 17 edges
8. `env` - 16 edges
9. `@sveltejs/kit` - 16 edges
10. `UploadManager` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `Resolved (registered Folder renames, issue #28, 2026-12-06)` --references--> `validateRenameAllowed()`  [INFERRED]
  context/open-questions.md → src/lib/server/rename-guard.ts
- `Config and docs` --references--> `getAccessLevel()`  [INFERRED]
  context/open-questions.md → src/lib/server/permissions.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts
- `Which layout` --references--> `folderHref()`  [INFERRED]
  context/modules/file-browser-ui.md → src/lib/cabinet/model.ts

## Import Cycles
- None detected.

## Communities (93 total, 12 thin omitted)

### Community 0 - "Files"
Cohesion: 0.16
Nodes (20): Code patterns, Files, Resolved (path security fixes, 2026-12-04), 6. Conventions and patterns, Load and action shapes, `src/lib/server`, approveFolderRequest(), hasRawSeparator() (+12 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.14
Nodes (12): { d, size = 16, width = 1.2 }, iconOf(), ICONS, KINDS, open, { pop = false }, sending, title (+4 more)

### Community 3 - "model.test.ts"
Cohesion: 0.09
Nodes (26): targets(), holdsSelected, {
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
	}, part, placed, buildCabinet(), file(), byName() (+18 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.07
Nodes (30): arrived, at, below, cabinet, changed(), crumbs, entries, files (+22 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.07
Nodes (34): Item, Bay, Folder, whereIs(), { at }, bar, barred, counter (+26 more)

### Community 7 - "admin/+page.svelte"
Cohesion: 0.20
Nodes (3): { data, form }, pending, { data, params }

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, typescript-eslint@^8.54.0, eslint (+6 more)

### Community 9 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, drizzle-orm@^0.45.1, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, sass-embedded@^1.98.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @tailwindcss/typography@^0.5.19 (+7 more)

### Community 10 - ".change"
Cohesion: 0.18
Nodes (5): key(), release(), itemFields(), post(), inside()

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "disk-space.ts"
Cohesion: 0.23
Nodes (10): Auth and identity, Behavior, Files, Gotchas, Hook and types, handle(), digest(), isAdminRoute() (+2 more)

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
Nodes (14): client-zip@2.5.1, prettier-plugin-tailwindcss@^0.7.2, svelte-check@^4.3.6, @types/bun@^1.4.2, @types/node@^22, name, private, type (+6 more)

### Community 18 - "eslint"
Cohesion: 0.11
Nodes (15): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), parent() (+7 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "Open questions, risks, contradictions"
Cohesion: 0.29
Nodes (7): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), Resolved (registered Folder renames, issue #28, 2026-12-06), Resolved (upload progress stream, issue #23, 2026-12-06)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (33): active, base, bays, byBay, camera, dialog, dialogLabel, dialogScale (+25 more)

### Community 22 - "Admin dashboard"
Cohesion: 0.19
Nodes (7): Admin dashboard, Behavior, Files, Gotchas, Interfaces, canGoBack, { data }

### Community 24 - "chunk-transfer.ts"
Cohesion: 0.06
Nodes (68): Upload pipeline (end to end), Decisions, Business rules, Domain, Glossary (summary), Behavior, Files, Gotchas (+60 more)

### Community 25 - "jobs"
Cohesion: 0.22
Nodes (9): outputs, runs-on, jobs, gate, round1, body, title, needs (+1 more)

### Community 26 - "decide.ts"
Cohesion: 0.09
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, Change, Finding (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.20
Nodes (10): name, deepseek-v4.1-flash, apiKey, baseURL, provider, soclaas, models, name (+2 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 31 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 32 - "inputs"
Cohesion: 0.15
Nodes (13): required, type, body, issue, round, title, required, type (+5 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.50
Nodes (3): CLAUDE.md Agent Instructions, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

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
Cohesion: 0.13
Nodes (16): Ask, ask, busy, download(), downloadPaths, {
		files,
		targets
	}, name, place (+8 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "permissions.ts"
Cohesion: 0.20
Nodes (15): Suspected bugs and risks, drizzle-orm, client, db, folder, folderPermission, folderRequest, denyFolderRequest() (+7 more)

### Community 45 - "download/+server.ts"
Cohesion: 0.16
Nodes (15): Request flow, Behavior, Gotchas, Permissions, RFC-5987, ACCESS_RANK, LoadedGrant, pathCovers() (+7 more)

### Community 46 - "Files"
Cohesion: 0.24
Nodes (4): Files (`src/lib/cabinet/`), Files, actionsFor(), options

### Community 47 - "files/+page.server.ts"
Cohesion: 0.43
Nodes (4): basename(), deleteManyItems(), storage(), del()

### Community 48 - "Popup.svelte"
Cohesion: 0.15
Nodes (13): Change, Edit, Place, Sheet, Spot, View, Holds, dirs (+5 more)

### Community 49 - "cabinet-access.ts"
Cohesion: 0.15
Nodes (16): @sveltejs/kit, Access, diskUse(), grantsOf, list(), openFolder(), requireAccess(), folderRequestState() (+8 more)

### Community 50 - "opencode.json"
Cohesion: 0.22
Nodes (8): autoupdate, model, permission, bash, edit, webfetch, $schema, share

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 53 - "Popup.svelte"
Cohesion: 0.21
Nodes (19): 2. Key components and responsibilities, facts, sizeOf(), cabinetFor(), fileKind(), inWords(), kindOf(), some() (+11 more)

### Community 54 - "cabinet-index.ts"
Cohesion: 0.10
Nodes (23): webdav, byName(), CanSee, limiter(), List, loadCabinetIndex(), inside(), read() (+15 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.14
Nodes (13): art, at, {
		folder,
		picked,
		onopen,
		onback
	}, AccordionGeometry, ACCORDIONS, Box, lifted, page (+5 more)

### Community 56 - "Sheet.svelte"
Cohesion: 0.13
Nodes (17): binding(), Contents, hash(), stagger(), at, cls, column, crumbs (+9 more)

### Community 57 - "soclaas.yml"
Cohesion: 0.22
Nodes (8): defaults, run, env, N, name, permissions, run-name, shell

### Community 58 - "UploadManager"
Cohesion: 0.13
Nodes (10): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice, Stopped (+2 more)

### Community 59 - "round3"
Cohesion: 0.28
Nodes (9): round3, secrets, secrets, if, needs, secrets, uses, CLAUDE_CODE_OAUTH_TOKEN (+1 more)

### Community 60 - "Codebase context"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 61 - "steps"
Cohesion: 0.29
Nodes (8): GH_TOKEN, OWNER, steps, steps, env, id, if, run

### Community 62 - "workflow_call"
Cohesion: 0.25
Nodes (8): required, on, workflow_call, CLAUDE_CODE_OAUTH_TOKEN, SOCLAAS_API_KEY, required, outputs, secrets

### Community 64 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 65 - "issues"
Cohesion: 0.48
Nodes (7): permissions, contents, issues, pull-requests, permissions, permissions, permissions

### Community 66 - "Explorer.svelte"
Cohesion: 0.07
Nodes (35): acts, { at }, barred, broken, by, choose(), COLUMNS, counter (+27 more)

### Community 67 - "issue"
Cohesion: 0.29
Nodes (7): issue, description, required, type, on, workflow_dispatch, inputs

### Community 68 - "architecture.md"
Cohesion: 0.23
Nodes (3): volumes, pgdata, README

### Community 69 - "with"
Cohesion: 0.57
Nodes (7): with, with, with, body, issue, round, title

### Community 70 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.14
Nodes (13): 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out, 8. Open questions, Calls into the slice, Calls out, Config and tooling (+5 more)

### Community 71 - "next"
Cohesion: 0.33
Nodes (6): next, if, needs, permissions, runs-on, actions

### Community 72 - "Handoff: file cabinet and explorer"
Cohesion: 0.33
Nodes (5): Finish, Handoff: file cabinet and explorer, Known gaps, Testing, Where things stand

### Community 73 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 74 - "soclaas-round.yml"
Cohesion: 0.29
Nodes (6): defaults, run, jobs, name, permissions, shell

### Community 76 - "round2"
Cohesion: 0.50
Nodes (4): round2, if, needs, uses

### Community 77 - "File cabinet"
Cohesion: 0.40
Nodes (5): Behavior, File cabinet, Files, Gotchas, URL

### Community 78 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 79 - "setActive"
Cohesion: 0.36
Nodes (8): cancelOpening(), dropSelected(), itemOf(), openFolder(), openInside(), pick(), setActive(), visit()

### Community 81 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 82 - "changed"
Cohesion: 0.43
Nodes (7): below(), changed(), close(), drawerHref(), goDrawer(), onwheel(), trailUp

### Community 83 - "NameInput.svelte"
Cohesion: 0.33
Nodes (3): svelte@^5.51.0, svelte, { files, label = 'Name' }

### Community 84 - "RequestFolder.svelte"
Cohesion: 0.33
Nodes (4): busy, { files, pending }, name, problem

### Community 85 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 86 - "File browser UI"
Cohesion: 0.40
Nodes (5): Behavior, File browser UI, Gotchas, Keyboard model (explorer), Which layout

### Community 87 - "back"
Cohesion: 0.50
Nodes (4): back(), flick(), focusFolder(), onkeydown()

### Community 89 - "drawerItem"
Cohesion: 0.67
Nodes (3): drawerItem(), isDrawerPicked(), pickDrawer()

### Community 92 - "accessOf"
Cohesion: 0.60
Nodes (3): accessOf(), level(), GET()

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Access Level`, `Folder`, `Personal Folder`, `Protected Root` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 611 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `publish`, `check`, `finish`, `code`, `review`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Access Level`, `Folder` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UploadLine.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `jobs` to `soclaas.yml`, `round3`, `round2`, `next`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `model.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08571428571428572 - nodes in this community are weakly interconnected._