# Graph Report - zt  (2026-12-28)

## Corpus Check
- 141 files · ~68,032 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 4, .scss 3, .woff2 3)

## Summary
- 1315 nodes · 2661 edges · 86 communities (76 shown, 10 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 232 edges (avg confidence: 0.94)
- Token cost: 143,028 input · 0 output

## Graph Freshness
- Built from commit: `e3d7767d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- files/+page.server.ts
- Grant
- UploadLine.svelte
- model.ts
- CloudFiles.svelte
- soclaas-queue.yml
- Panel.svelte
- getAccessLevel
- conventions.md
- package.json
- soclaas.yml
- npm Scripts
- Postgres Compose Service
- totalChunks
- TypeScript Config
- vite.config.ts
- PreviewPane.svelte
- devDependencies
- eslint
- manifest.json
- Open questions, risks, contradictions
- Cabinet.svelte
- hooks.server.ts
- Root Layout & Favicon
- chunk-transfer.ts
- jobs
- decide.ts
- opencode.json
- with
- Svelte Logo Asset
- round3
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
- webdav.ts
- cabinet-access.ts
- Files
- upload-conflict.ts
- Popup.svelte
- cabinet-index.ts
- Exported library functions
- Database
- upload-state.ts
- Popup.svelte
- cabinet-index.ts
- Accordion.svelte
- UI / client-side slice
- ref_bun_test
- UploadManager
- files/+page.server.ts
- UI / client-side slice
- admin/+page.svelte
- permission
- eslint-config-prettier
- steps
- @sveltejs/vite-plugin-svelte
- Explorer.svelte
- workflow_call
- architecture.md
- env
- Server-side slice (hooks, $lib, server routes, config)
- issues
- Handoff: file cabinet and explorer
- issue
- soclaas-round.yml
- cloud/+page.svelte
- with
- next
- HelpOverlay.svelte
- dependencies
- round2
- Survey (Phase 1)
- drizzle-kit
- eslint-plugin-svelte
- @sveltejs/adapter-node
- Architecture

## God Nodes (most connected - your core abstractions)
1. `Files` - 38 edges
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
- `Files` --references--> `del()`  [INFERRED]
  context/modules/storage-webdav.md → src/lib/server/bulk-delete.test.ts
- `4. Data models (client state)` --references--> `UploadManager`  [INFERRED]
  context/_raw/ui.md → src/routes/cloud/files/upload.svelte.ts
- `In-memory state (per Node process, lost on restart)` --references--> `totalChunks()`  [INFERRED]
  context/_raw/server.md → src/lib/upload-constants.ts

## Import Cycles
- None detected.

## Communities (86 total, 10 thin omitted)

### Community 0 - "files/+page.server.ts"
Cohesion: 0.23
Nodes (14): Suspected bugs and risks, drizzle-orm, client, db, folder, folderPermission, folderRequest, denyFolderRequest() (+6 more)

### Community 1 - "Grant"
Cohesion: 0.18
Nodes (11): Access Level, Admin, Folder, Folder Request, General Grant, Grant, Personal Folder, Protected Root (+3 more)

### Community 2 - "UploadLine.svelte"
Cohesion: 0.14
Nodes (11): { d, size = 16, width = 1.2 }, iconOf(), ICONS, KINDS, open, { pop = false }, sending, title (+3 more)

### Community 3 - "model.ts"
Cohesion: 0.09
Nodes (21): holdsSelected, {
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
	}, part, placed, buildCabinet(), file(), byName(), canMoveInto() (+13 more)

### Community 4 - "CloudFiles.svelte"
Cohesion: 0.07
Nodes (25): arrived, at, below, cabinet, crumbs, entries, files, full (+17 more)

### Community 5 - "soclaas-queue.yml"
Cohesion: 0.05
Nodes (41): concurrency, cancel-in-progress, group, defaults, run, env, FINISHED, GH_TOKEN (+33 more)

### Community 6 - "Panel.svelte"
Cohesion: 0.07
Nodes (35): Item, Bay, Folder, UNFILED, whereIs(), { at }, bar, barred (+27 more)

### Community 7 - "getAccessLevel"
Cohesion: 0.19
Nodes (20): Code patterns, Files, Gotchas, Resolved (path security fixes, 2026-12-04), 6. Conventions and patterns, `src/lib/server`, graphify-out, approveFolderRequest() (+12 more)

### Community 8 - "conventions.md"
Cohesion: 0.12
Nodes (14): gitignorePath, eslint@^9.39.2, @eslint/compat@^2.0.2, eslint-config-prettier@^10.1.8, @eslint/js@^9.39.2, globals@^17.3.0, typescript-eslint@^8.54.0, eslint (+6 more)

### Community 9 - "package.json"
Cohesion: 0.13
Nodes (14): client-zip@2.5.1, prettier-plugin-tailwindcss@^0.7.2, svelte-check@^4.3.6, @types/bun@^1.4.2, @types/node@^22, name, private, type (+6 more)

### Community 10 - "soclaas.yml"
Cohesion: 0.22
Nodes (8): defaults, run, env, N, name, permissions, run-name, shell

### Community 11 - "npm Scripts"
Cohesion: 0.13
Nodes (15): scripts, build, check, check:watch, db:generate, db:migrate, db:push, db:start (+7 more)

### Community 12 - "Postgres Compose Service"
Cohesion: 0.20
Nodes (10): environment, image, ports, restart, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+2 more)

### Community 13 - "totalChunks"
Cohesion: 0.18
Nodes (15): Files, Gotchas, Interfaces, Upload pipeline, Resolved (upload init validation and transfer ownership, issue #24, 2026-12-06), 3. Public interfaces, HTTP endpoints, Load and action shapes (+7 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+4 more)

### Community 15 - "vite.config.ts"
Cohesion: 0.29
Nodes (6): @tailwindcss/vite@^4.1.18, vite@^7.3.1, vite-plugin-devtools-json@^1.0.0, @tailwindcss/vite, vite, vite-plugin-devtools-json

### Community 16 - "PreviewPane.svelte"
Cohesion: 0.29
Nodes (7): Conventions, Environment variable names, Scripts (package.json), Stack, Styling, Svelte 5, Testing

### Community 17 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, drizzle-orm@^0.45.1, prettier@^3.8.1, prettier-plugin-svelte@^3.4.1, sass-embedded@^1.98.0, @sveltejs/kit@^2.50.2, tailwindcss@^4.1.18, @tailwindcss/typography@^0.5.19 (+7 more)

### Community 18 - "eslint"
Cohesion: 0.11
Nodes (15): basename(), Download, Entry, isSelectable(), lazyStream(), prepareDownload(), lookup(), parent() (+7 more)

### Community 19 - "manifest.json"
Cohesion: 0.02
Nodes (85): /_blob/000ae11193e0aced549973263530abbe, /_blob/00f076430ddc242544e50173caf6f38b, /_blob/01296575275c75abd46b337e38220739, /_blob/039c6d522a7456efa57d90db7b4ac3c1, /_blob/0dbeeaeb67f9c8782162a88f2be3fa40, /_blob/0e2c792089369d515615ad86f11e85a7, /_blob/0e594116698c5071bd6b17da6c0b7775, /_blob/110156a6ae49b60de4806fdb1cbc40ba (+77 more)

### Community 20 - "Open questions, risks, contradictions"
Cohesion: 0.16
Nodes (12): Admin and grants, Config and docs, Dead code and unused exports, Open questions, risks, contradictions, Resolved (file browser actions, issue #29, 2026-12-06), Resolved (registered Folder renames, issue #28, 2026-12-06), Resolved (upload overwrite prompt, issue #26, 2026-12-27), Resolved (upload progress stream, issue #23, 2026-12-06) (+4 more)

### Community 21 - "Cabinet.svelte"
Cohesion: 0.05
Nodes (55): active, back(), base, bays, below(), byBay, camera, cancelOpening() (+47 more)

### Community 24 - "chunk-transfer.ts"
Cohesion: 0.20
Nodes (9): canWriteChunk(), getTransfer(), ROOT, dirs, Meta, transfers, writeChunk(), touchUploadSession() (+1 more)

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

### Community 30 - "round3"
Cohesion: 0.28
Nodes (9): round3, secrets, secrets, if, needs, secrets, uses, CLAUDE_CODE_OAUTH_TOKEN (+1 more)

### Community 31 - "disk-space.ts"
Cohesion: 0.15
Nodes (17): Disk space, Files, Gotchas, diskUse(), openFolder(), requireAccess(), DiskSpace, execFileAsync (+9 more)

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
Cohesion: 0.13
Nodes (17): Ask, ask, busy, download(), downloadPaths, {
		files,
		targets
	}, name, picked() (+9 more)

### Community 42 - "code"
Cohesion: 0.29
Nodes (7): outputs, permissions, runs-on, timeout-minutes, code, agent, stop

### Community 43 - "review"
Cohesion: 0.29
Nodes (7): review, verdict, if, needs, outputs, runs-on, timeout-minutes

### Community 44 - "webdav.ts"
Cohesion: 0.14
Nodes (21): Behavior, Files, Storage (WebDAV), 7. Non-obvious behavior / gotchas, RFC-5987, createDirectory(), deleteItem(), encodePath() (+13 more)

### Community 45 - "cabinet-access.ts"
Cohesion: 0.15
Nodes (17): Request flow, Behavior, Gotchas, Permissions, ACCESS_RANK, LoadedGrant, pathCovers(), resolveAccessLevel() (+9 more)

### Community 46 - "Files"
Cohesion: 0.09
Nodes (15): Behavior, File browser UI, Files (`src/lib/cabinet/`), Gotchas, Keyboard model (explorer), Which layout, Files, key() (+7 more)

### Community 47 - "upload-conflict.ts"
Cohesion: 0.43
Nodes (5): basenameOf(), DEFAULT_CONFLICT, keepBothName(), parentPrefix(), parseConflictChoice()

### Community 48 - "Popup.svelte"
Cohesion: 0.12
Nodes (12): svelte@^5.51.0, svelte, Change, Edit, Sheet, Spot, View, { files, label = 'Name' } (+4 more)

### Community 49 - "cabinet-index.ts"
Cohesion: 0.14
Nodes (16): webdav, CabinetIndex, IndexFolder, list(), byName(), CanSee, List, loadCabinetIndex() (+8 more)

### Community 50 - "Exported library functions"
Cohesion: 0.38
Nodes (10): Exported library functions, cleanupStaleTransfers(), createChunkTransfer(), isComplete(), isValidTransferId(), receivedChunks(), FolderPermissionRow, FolderRow (+2 more)

### Community 51 - "Database"
Cohesion: 0.50
Nodes (4): Database, Files, Gotchas, Tables

### Community 52 - "upload-state.ts"
Cohesion: 0.33
Nodes (11): Upload pipeline (end to end), Decisions, Behavior, claimFinalize(), markDone(), streamChunksInOrder(), existingNames(), FinalizeCtx (+3 more)

### Community 53 - "Popup.svelte"
Cohesion: 0.13
Nodes (29): 2. Key components and responsibilities, switchCabinet(), facts, sizeOf(), Place, cabinetFor(), cabinetHref(), fileKind() (+21 more)

### Community 54 - "cabinet-index.ts"
Cohesion: 0.11
Nodes (16): @sveltejs/kit, Entry, Holds, accessOf(), limiter(), MAX_REQUESTS, Allow, holds() (+8 more)

### Community 55 - "Accordion.svelte"
Cohesion: 0.10
Nodes (19): Behavior, File cabinet, Files, Gotchas, URL, art, at, {
		folder,
		picked,
		onopen,
		onback
	} (+11 more)

### Community 56 - "UI / client-side slice"
Cohesion: 0.13
Nodes (17): binding(), Contents, hash(), stagger(), at, cls, column, crumbs (+9 more)

### Community 57 - "ref_bun_test"
Cohesion: 0.28
Nodes (7): progressStream(), emitUploadEvent(), getOrCreateUploadSession(), UploadEvent, uploads, UploadSession, GET()

### Community 58 - "UploadManager"
Cohesion: 0.20
Nodes (6): ChunkTransfer, ConflictChoice, FileState, Stopped, UploadManager, uuid()

### Community 59 - "files/+page.server.ts"
Cohesion: 0.31
Nodes (4): validateRenameAllowed(), actions, denyRedirect(), requireModify()

### Community 60 - "UI / client-side slice"
Cohesion: 0.25
Nodes (7): 1. Purpose, 4. Data models (client state), 5. Dependencies, 6. Conventions and patterns, 7. Non-obvious behavior / gotchas, 8. Open questions, UI / client-side slice

### Community 61 - "admin/+page.svelte"
Cohesion: 0.20
Nodes (3): { data, form }, pending, { data, params }

### Community 62 - "permission"
Cohesion: 0.40
Nodes (5): Admin dashboard, Behavior, Files, Gotchas, Interfaces

### Community 63 - "eslint-config-prettier"
Cohesion: 0.50
Nodes (4): Codebase context, Files, How to keep it updated, How to use

### Community 64 - "steps"
Cohesion: 0.29
Nodes (8): GH_TOKEN, OWNER, steps, steps, env, id, if, run

### Community 66 - "Explorer.svelte"
Cohesion: 0.06
Nodes (38): changed(), targets(), acts, { at }, barred, broken, by, choose() (+30 more)

### Community 67 - "workflow_call"
Cohesion: 0.25
Nodes (8): required, on, workflow_call, CLAUDE_CODE_OAUTH_TOKEN, SOCLAAS_API_KEY, required, outputs, secrets

### Community 68 - "architecture.md"
Cohesion: 0.16
Nodes (7): volumes, pgdata, Business rules, Domain, Domain Glossary (CONTEXT.md), Glossary (summary), README

### Community 69 - "env"
Cohesion: 0.25
Nodes (8): env, BODY, BRANCH, CLAUDE_CODE_VERSION, N, OPENCODE_VERSION, ROUND, TITLE

### Community 70 - "Server-side slice (hooks, $lib, server routes, config)"
Cohesion: 0.09
Nodes (25): Auth and identity, Behavior, Files, Gotchas, 1. Purpose of the slice, 2. Key components and responsibilities, 4. Data models, 5. Dependencies in and out (+17 more)

### Community 71 - "issues"
Cohesion: 0.48
Nodes (7): permissions, contents, issues, pull-requests, permissions, permissions, permissions

### Community 72 - "Handoff: file cabinet and explorer"
Cohesion: 0.33
Nodes (5): Finish, Handoff: file cabinet and explorer, Known gaps, Testing, Where things stand

### Community 73 - "issue"
Cohesion: 0.29
Nodes (7): issue, description, required, type, on, workflow_dispatch, inputs

### Community 74 - "soclaas-round.yml"
Cohesion: 0.29
Nodes (6): defaults, run, jobs, name, permissions, shell

### Community 76 - "with"
Cohesion: 0.57
Nodes (7): with, with, with, body, issue, round, title

### Community 77 - "next"
Cohesion: 0.33
Nodes (6): next, if, needs, permissions, runs-on, actions

### Community 78 - "HelpOverlay.svelte"
Cohesion: 0.50
Nodes (3): { canEdit, onclose }, closeBtn, keys

### Community 79 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, html2canvas@^1.4.1, postgres@^3.4.8, webdav@^5.9.0, html2canvas, postgres

### Community 80 - "round2"
Cohesion: 0.50
Nodes (4): round2, if, needs, uses

### Community 81 - "Survey (Phase 1)"
Cohesion: 0.29
Nodes (6): Entry points, Existing docs, Size, Stack, Survey (Phase 1), Top-level layout

### Community 85 - "Architecture"
Cohesion: 0.40
Nodes (5): Architecture, Deployment shape, In-memory state and restart behavior, Overview, Routes

## Knowledge Gaps
- **12 isolated node(s):** `RFC-5987`, `Access Level`, `Folder`, `Personal Folder`, `Protected Root` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 616 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `soclaas-round.yml` to `publish`, `check`, `finish`, `code`, `review`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `getAccessLevel()` (e.g. with `Code patterns` and `Business rules`) actually correct?**
  _`getAccessLevel()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5987`, `Access Level`, `Folder` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UploadLine.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `jobs` to `round2`, `soclaas.yml`, `next`, `round3`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Exported library functions` (e.g. with `claimFinalize()` and `cleanupStaleTransfers()`) actually correct?**
  _`Exported library functions` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `model.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0946969696969697 - nodes in this community are weakly interconnected._