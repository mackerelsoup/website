# Graph Report - zt  (2026-12-27)

## Corpus Check
- 140 files · ~67,075 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1309 nodes · 2646 edges · 82 communities (71 shown, 11 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 230 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `3aa7c5fc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files/+page.server.ts
- Grant
- UploadLine.svelte
- model.test.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- cabinet-index.ts
- conventions.md
- devDependencies
- .change
- npm Scripts
- Postgres Compose Service
- totalChunks
- TypeScript Config
- vite.config.ts
- PreviewPane.svelte
- package.json
- eslint
- manifest.json
- Open questions, risks, contradictions
- Cabinet.svelte
- no-access/+page.svelte
- Root Layout & Favicon
- chunk-transfer.ts
- jobs
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- Drawer.svelte
- disk-space.ts
- env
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
- finalize-upload.ts
- permissions.md
- Files
- upload-conflict.ts
- Popup.svelte
- cabinet-access.ts
- Database
- drizzle-kit
- Popup.svelte
- cabinet-index.ts
- Accordion.svelte
- Sheet.svelte
- soclaas.yml
- UploadManager
- round3
- eslint
- steps
- eslint-plugin-svelte
- issues
- Explorer.svelte
- issue
- conventions.md
- with
- Server-side slice (hooks, $lib, server routes, config)
- next
- Handoff: file cabinet and explorer
- dependencies
- cloud/+page.svelte
- round2
- File cabinet
- HelpOverlay.svelte
- Survey (Phase 1)
- NameInput.svelte
- RequestFolder.svelte
- Architecture
- parentOf
- @sveltejs/kit

## God Nodes (most connected - your core abstractions)
1. `Files` - 37 edges
2. `getAccessLevel()` - 26 edges
3. `Exported library functions` - 24 edges
4. `nameOf()` - 21 edges
5. `finalizeFile()` - 20 edges
6. `Files` - 19 edges
7. `normalizePath()` - 17 edges
8. `UploadManager` - 16 edges
9. `env` - 16 edges
10. `@sveltejs/kit` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Decisions` --references--> `view()`  [INFERRED]
  context/decisions.md → src/lib/server/download.ts
- `Which layout` --references--> `folderHref()`  [INFERRED]
  context/modules/file-browser-ui.md → src/lib/cabinet/model.ts
- `Resolved (file browser actions, issue #29, 2026-12-06)` --references--> `deleteManyItems()`  [INFERRED]
  context/open-questions.md → src/lib/server/bulk-delete.ts
- `Resolved (registered Folder renames, issue #28, 2026-12-06)` --references--> `validateRenameAllowed()`  [INFERRED]
  context/open-questions.md → src/lib/server/rename-guard.ts
- `Config and docs` --references--> `getAccessLevel()`  [INFERRED]
  context/open-questions.md → src/lib/server/permissions.ts

## Import Cycles
- None detected.

## Communities (82 total, 11 thin omitted)

### Community 0 - "files/+page.server.ts"
Cohesion: 0.11
Nodes (41): Request flow, Behavior, Files, Gotchas, Permissions, Resolved (path security fixes, 2026-12-04), 6. Conventions and patterns, `src/lib/server` (+33 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.14
Nodes (12): { d, size = 16, width = 1.2 }, iconOf(), ICONS, KINDS, open, { pop = false }, sending, title (+4 more)

### Community 3 - "model.test.ts"
Cohesion: 0.12
Nodes (20): binding(), buildCabinet(), file(), byName(), CabinetIndex, canMoveInto(), flattenLabel(), folderHref() (+12 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.06
Nodes (25): arrived, at, below, cabinet, entries, files, full, key (+17 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.08
Nodes (32): Item, UNFILED, whereIs(), { at }, bar, barred, counter, drafting (+24 more)

### Community 7 - "cabinet-index.ts"
Cohesion: 0.18
Nodes (13): webdav, Entry, byName(), CanSee, List, loadCabinetIndex(), inside(), read() (+5 more)

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (16): gitignorePath, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, @sveltejs/adapter-node@^5.5.2, @sveltejs/vite-plugin-svelte@^6.2.4, typescript-eslint@^8.54.0 (+8 more)

### Community 9 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, client-zip@2.5.1, drizzle-orm@^0.45.1, prettier-plugin-svelte@^3.4.1, sass-embedded@^1.98.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @types/bun@^1.4.2 (+7 more)

### Community 10 - ".change"
Cohesion: 0.21
Nodes (5): key(), release(), itemFields(), post(), inside()

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "totalChunks"
Cohesion: 0.24
Nodes (12): Files, Gotchas, Interfaces, Upload pipeline, Resolved (upload init validation and transfer ownership, issue #24, 2026-12-06), `src/lib` (importable from client code unless under `server/`), 3. Public interfaces, CHUNK_SIZE (+4 more)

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
Nodes (19): RFC-5987, basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup() (+11 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "Open questions, risks, contradictions"
Cohesion: 0.13
Nodes (15): Admin dashboard, Behavior, Files, Gotchas, Interfaces, Admin and grants, Config and docs, Dead code and unused exports (+7 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (57): active, back(), base, bays, below(), byBay, camera, cancelOpening() (+49 more)

### Community 24 - "chunk-transfer.ts"
Cohesion: 0.11
Nodes (37): Upload pipeline (end to end), Code patterns, Decisions, Behavior, 3. Public interfaces, 7. Non-obvious behavior / gotchas, Exported library functions, HTTP endpoints (+29 more)

### Community 25 - "jobs"
Cohesion: 0.22
Nodes (9): outputs, runs-on, jobs, gate, round1, body, title, needs (+1 more)

### Community 26 - "decide.ts"
Cohesion: 0.09
Nodes (31): Files, Gotchas, Jobs and credentials, Repo setup (owner, before the first run), Rules, SoCLaaS pipeline, Change, Finding (+23 more)

### Community 27 - "opencode.json"
Cohesion: 0.11
Nodes (18): autoupdate, name, model, deepseek-v4.1-flash, apiKey, baseURL, permission, bash (+10 more)

### Community 28 - "with"
Cohesion: 0.23
Nodes (17): steps, steps, steps, steps, steps, continue-on-error, id, if (+9 more)

### Community 30 - "Drawer.svelte"
Cohesion: 0.29
Nodes (7): holdsSelected, {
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
	}, part, placed, Bay, Folder, Drawers

### Community 31 - "disk-space.ts"
Cohesion: 0.21
Nodes (10): Disk space, Files, Gotchas, DiskSpace, execFileAsync, getCachedDiskSpace(), getDiskSpaceError(), refresh() (+2 more)

### Community 32 - "env"
Cohesion: 0.06
Nodes (33): required, type, required, defaults, run, env, BODY, BRANCH (+25 more)

### Community 33 - "CLAUDE.md Agent Instructions"
Cohesion: 0.50
Nodes (3): CLAUDE.md Agent Instructions, GitHub Issue Tracker Conventions, Wayfinding Map/Child Ticket Operations

### Community 34 - "publish"
Cohesion: 0.33
Nodes (6): publish, sha, if, needs, outputs, runs-on

### Community 36 - "finish"
Cohesion: 0.29
Nodes (8): permissions, permissions, permissions, contents, issues, pull-requests, permissions, permissions

### Community 37 - "env"
Cohesion: 0.15
Nodes (13): AGENT, AGENT_OUTCOME, BASE, CHECK, CLAUDE_CODE_OAUTH_TOKEN, CODE, GH_TOKEN, OPENCODE_CONFIG (+5 more)

### Community 39 - "check"
Cohesion: 0.22
Nodes (9): env, needs, runs-on, timeout-minutes, TAILSCALE_OAUTH_CLIENT, TAILSCALE_OAUTH_PASSWORD, WEBDAV_PASSWORD, WEBDAV_URL (+1 more)

### Community 40 - "finish"
Cohesion: 0.25
Nodes (8): if, needs, outputs, runs-on, finish, result, value, outputs

### Community 41 - "Actions.svelte"
Cohesion: 0.12
Nodes (18): Ask, ask, busy, download(), downloadPaths, {
		files,
		targets
	}, name, picked() (+10 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, runs-on, timeout-minutes, jobs, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "finalize-upload.ts"
Cohesion: 0.18
Nodes (20): Behavior, Files, Gotchas, Storage (WebDAV), storage(), del(), existingNames(), FinalizeCtx (+12 more)

### Community 45 - "permissions.md"
Cohesion: 0.13
Nodes (10): Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), Domain Docs Agent Guide, ACCESS_RANK, LoadedGrant, pathCovers() (+2 more)

### Community 47 - "upload-conflict.ts"
Cohesion: 0.48
Nodes (5): basenameOf(), DEFAULT_CONFLICT, keepBothName(), parentPrefix(), parseConflictChoice()

### Community 48 - "Popup.svelte"
Cohesion: 0.17
Nodes (8): Change, Edit, Place, Sheet, Spot, View, addPicks(), Holds

### Community 49 - "cabinet-access.ts"
Cohesion: 0.31
Nodes (11): Access, diskUse(), grantsOf, list(), openFolder(), requireAccess(), folderRequestState(), load() (+3 more)

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 53 - "Popup.svelte"
Cohesion: 0.14
Nodes (27): 2. Key components and responsibilities, crumbs, switchCabinet(), facts, sizeOf(), cabinetFor(), fileKind(), inWords() (+19 more)

### Community 54 - "cabinet-index.ts"
Cohesion: 0.16
Nodes (10): limiter(), MAX_REQUESTS, Allow, holds(), List, MAX_FOUND, allow, TREE (+2 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.12
Nodes (15): art, at, {
		folder,
		picked,
		onopen,
		onback
	}, AccordionGeometry, ACCORDIONS, Box, lifted, page (+7 more)

### Community 56 - "Sheet.svelte"
Cohesion: 0.13
Nodes (16): Contents, hash(), stagger(), at, cls, column, crumbs, date() (+8 more)

### Community 57 - "soclaas.yml"
Cohesion: 0.22
Nodes (8): defaults, run, env, N, name, permissions, run-name, shell

### Community 58 - "UploadManager"
Cohesion: 0.13
Nodes (10): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice, Stopped (+2 more)

### Community 59 - "round3"
Cohesion: 0.28
Nodes (9): round3, secrets, secrets, if, needs, secrets, uses, CLAUDE_CODE_OAUTH_TOKEN (+1 more)

### Community 61 - "steps"
Cohesion: 0.29
Nodes (8): GH_TOKEN, OWNER, steps, steps, env, id, if, run

### Community 65 - "issues"
Cohesion: 0.48
Nodes (7): permissions, contents, issues, pull-requests, permissions, permissions, permissions

### Community 66 - "Explorer.svelte"
Cohesion: 0.06
Nodes (33): changed(), acts, { at }, barred, broken, by, choose(), COLUMNS (+25 more)

### Community 67 - "issue"
Cohesion: 0.29
Nodes (7): issue, description, required, type, on, workflow_dispatch, inputs

### Community 68 - "conventions.md"
Cohesion: 0.09
Nodes (18): volumes, pgdata, Codebase context, Files, How to keep it updated, How to use, README, App (+10 more)

### Community 69 - "with"
Cohesion: 0.57
Nodes (7): with, with, with, body, issue, round, title

### Community 70 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.10
Nodes (23): Auth and identity, Behavior, Files, Gotchas, 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out (+15 more)

### Community 71 - "next"
Cohesion: 0.33
Nodes (6): next, if, needs, permissions, runs-on, actions

### Community 72 - "Handoff: file cabinet and explorer"
Cohesion: 0.33
Nodes (5): Finish, Handoff: file cabinet and explorer, Known gaps, Testing, Where things stand

### Community 73 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 76 - "round2"
Cohesion: 0.50
Nodes (4): round2, if, needs, uses

### Community 77 - "File cabinet"
Cohesion: 0.40
Nodes (5): Behavior, File cabinet, Files, Gotchas, URL

### Community 78 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 81 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 83 - "NameInput.svelte"
Cohesion: 0.33
Nodes (3): svelte@^5.51.0, svelte, { files, label = 'Name' }

### Community 84 - "RequestFolder.svelte"
Cohesion: 0.33
Nodes (4): busy, { files, pending }, name, problem

### Community 85 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

### Community 86 - "parentOf"
Cohesion: 0.19
Nodes (11): Behavior, File browser UI, Files (`src/lib/cabinet/`), Gotchas, Keyboard model (explorer), Which layout, targets(), preview (+3 more)

### Community 92 - "@sveltejs/kit"
Cohesion: 0.29
Nodes (5): @sveltejs/kit, accessOf(), level(), search(), GET()

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Access Level`, `Folder`, `Personal Folder`, `Protected Root` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 613 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `code` to `env`, `publish`, `check`, `finish`, `review`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Access Level`, `Folder` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `files/+page.server.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11433756805807622 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `jobs` to `soclaas.yml`, `round3`, `round2`, `next`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `UploadLine.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._