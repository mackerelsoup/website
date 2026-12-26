# Graph Report - zt  (2026-12-27)

## Corpus Check
- 129 files · ~62,396 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1273 nodes · 2517 edges · 82 communities (73 shown, 9 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 225 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `94b04b81`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- path-utils.ts
- Grant
- UploadLine.svelte
- model.test.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- admin/+page.svelte
- conventions.md
- devDependencies
- cabinet-index.ts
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
- Admin dashboard
- Root Layout & Favicon
- Exported library functions
- jobs
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- open-questions.md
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
- getAccessLevel
- Files
- files/+page.server.ts
- ref_types
- cabinet-access.ts
- opencode.json
- Database
- drizzle-kit
- Popup.svelte
- cabinet-index.test.ts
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
- tree.test.ts
- next
- Handoff: file cabinet and explorer
- dependencies
- soclaas-round.yml
- cloud/+page.svelte
- round2
- File cabinet
- HelpOverlay.svelte
- Domain
- app.d.ts
- eslint

## God Nodes (most connected - your core abstractions)
1. `Files` - 37 edges
2. `Exported library functions` - 26 edges
3. `getAccessLevel()` - 25 edges
4. `nameOf()` - 21 edges
5. `Files` - 21 edges
6. `finalizeFile()` - 17 edges
7. `env` - 16 edges
8. `@sveltejs/kit` - 16 edges
9. `cabinetFor()` - 15 edges
10. `UploadManager` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Which layout` --references--> `folderHref()`  [INFERRED]
  context/modules/file-browser-ui.md → src/lib/cabinet/model.ts
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `Exported library functions` --references--> `FolderPermissionRow`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `Exported library functions` --references--> `FolderRow`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts
- `8. Open questions` --references--> `listGeneralViewOnlyFolders()`  [INFERRED]
  context/_raw/server.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (82 total, 9 thin omitted)

### Community 0 - "path-utils.ts"
Cohesion: 0.29
Nodes (12): Code patterns, `src/lib/server`, normalizePath(), validateFolderName(), validateFolderPath(), listGeneralViewOnlyFolders(), assertEditGrantAllowed(), assertFolderProvisionAllowed() (+4 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.14
Nodes (11): { d, size = 16, width = 1.2 }, iconOf(), ICONS, KINDS, open, { pop = false }, sending, title (+3 more)

### Community 3 - "model.test.ts"
Cohesion: 0.08
Nodes (31): Gotchas, targets(), holdsSelected, {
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
	}, part, placed, Bay, binding() (+23 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.05
Nodes (37): arrived, at, below, cabinet, crumbs, entries, files, full (+29 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.08
Nodes (31): Item, whereIs(), { at }, bar, barred, counter, drafting, editing (+23 more)

### Community 7 - "admin/+page.svelte"
Cohesion: 0.22
Nodes (3): @sveltejs/kit, { data, form }, pending

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (16): gitignorePath, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, typescript-eslint@^8.54.0 (+8 more)

### Community 9 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, prettier-plugin-svelte@^3.4.1, sass-embedded@^1.98.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @types/bun@^1.4.2 (+7 more)

### Community 10 - "cabinet-index.ts"
Cohesion: 0.21
Nodes (10): Entry, accessOf(), MAX_REQUESTS, Allow, holds(), List, search(), walk() (+2 more)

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
Nodes (14): prettier@^3.8.1, prettier-plugin-tailwindcss@^0.7.2, svelte-check@^4.3.6, @tailwindcss/typography@^0.5.19, typescript@^5.9.3, name, private, type (+6 more)

### Community 18 - "eslint"
Cohesion: 0.10
Nodes (17): RFC-5987, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup() (+9 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "webdav.ts"
Cohesion: 0.19
Nodes (21): Behavior, Files, Storage (WebDAV), Suspected bugs and risks, 7. Non-obvious behavior / gotchas, `src/lib` (importable from client code unless under `server/`), denyFolderRequest(), totalChunks() (+13 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (57): active, back(), base, bays, below(), byBay, camera, cancelOpening() (+49 more)

### Community 22 - "Admin dashboard"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 24 - "Exported library functions"
Cohesion: 0.06
Nodes (53): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes, Upload pipeline (end to end), Decisions, Behavior (+45 more)

### Community 25 - "jobs"
Cohesion: 0.22
Nodes (9): outputs, runs-on, jobs, gate, round1, body, title, needs (+1 more)

### Community 26 - "decide.ts"
Cohesion: 0.09
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, Change, Finding (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.20
Nodes (10): x-test-1, apiKey, baseURL, provider, soclaas, models, name, npm (+2 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "open-questions.md"
Cohesion: 0.26
Nodes (8): Domain Glossary (CONTEXT.md), Files, Gotchas, Interfaces, Upload pipeline, CHUNK_SIZE, computeTransferId(), FileState

### Community 31 - "disk-space.ts"
Cohesion: 0.27
Nodes (6): DiskSpace, execFileAsync, getDiskSpaceError(), refresh(), CORS_HEADERS, GET()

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
Nodes (19): svelte@^5.51.0, svelte, Ask, ask, busy, download(), downloadPaths, {
		files,
		targets
	} (+11 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "permissions.ts"
Cohesion: 0.23
Nodes (15): drizzle-orm, client, db, folder, folderPermission, folderRequest, approveFolderRequest(), Executor (+7 more)

### Community 45 - "getAccessLevel"
Cohesion: 0.13
Nodes (25): Request flow, Behavior, Files, Gotchas, Permissions, Gotchas, Admin and grants, Config and docs (+17 more)

### Community 46 - "Files"
Cohesion: 0.09
Nodes (15): Behavior, File browser UI, Files (`src/lib/cabinet/`), Gotchas, Keyboard model (explorer), Which layout, Files, key() (+7 more)

### Community 47 - "files/+page.server.ts"
Cohesion: 0.26
Nodes (7): basename(), deleteManyItems(), storage(), del(), actions, denyRedirect(), requireModify()

### Community 48 - "ref_types"
Cohesion: 0.20
Nodes (3): { data }, canGoBack, { data }

### Community 49 - "cabinet-access.ts"
Cohesion: 0.23
Nodes (15): Disk space, Files, Gotchas, Access, diskUse(), grantsOf, list(), openFolder() (+7 more)

### Community 50 - "opencode.json"
Cohesion: 0.22
Nodes (8): autoupdate, model, permission, bash, edit, webfetch, $schema, share

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 53 - "Popup.svelte"
Cohesion: 0.16
Nodes (24): 2. Key components and responsibilities, facts, sizeOf(), cabinetFor(), fileKind(), inWords(), kindOf(), entryRow() (+16 more)

### Community 54 - "cabinet-index.test.ts"
Cohesion: 0.19
Nodes (13): webdav, byName(), CanSee, limiter(), List, loadCabinetIndex(), inside(), read() (+5 more)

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
Nodes (16): Contents, hash(), stagger(), at, cls, column, crumbs, date() (+8 more)

### Community 57 - "soclaas.yml"
Cohesion: 0.22
Nodes (8): defaults, run, env, N, name, permissions, run-name, shell

### Community 58 - "UploadManager"
Cohesion: 0.08
Nodes (18): 1. Purpose, 3. Public interfaces, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice (+10 more)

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
Cohesion: 0.06
Nodes (37): changed(), acts, { at }, barred, broken, by, choose(), COLUMNS (+29 more)

### Community 67 - "issue"
Cohesion: 0.29
Nodes (7): issue, description, required, type, on, workflow_dispatch, inputs

### Community 68 - "architecture.md"
Cohesion: 0.21
Nodes (3): volumes, pgdata, README

### Community 69 - "with"
Cohesion: 0.57
Nodes (7): with, with, with, body, issue, round, title

### Community 70 - "tree.test.ts"
Cohesion: 0.25
Nodes (3): MAX_FOUND, allow, TREE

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
Cohesion: 0.50
Nodes (4): Behavior, File cabinet, Files, URL

### Community 78 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 79 - "Domain"
Cohesion: 0.67
Nodes (3): Business rules, Domain, Glossary (summary)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-5987`, `ADR-0002`, `Access Level`, `Folder`, `Personal Folder` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 607 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `publish`, `check`, `finish`, `code`, `review`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `ADR-0002`, `Access Level` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UploadLine.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `jobs` to `soclaas.yml`, `round3`, `round2`, `next`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `model.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._