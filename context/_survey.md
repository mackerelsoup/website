# Survey (Phase 1)

Snapshot taken 2026-12-01 on branch `main` (working tree had uncommitted edits to
`src/routes/cloud/files/+page.svelte` and `components/ListPane.svelte`).

Excluded: `node_modules/`, `build/`, `.svelte-kit/`, `bun.lock`, `graphify-out/`, `.env`.

## Size

~70 tracked/untracked source files, ~5.7k lines total; **~4.4k lines of actual code**.

| Language | Files | Lines |
|---|---|---|
| Svelte (`.svelte`) | 15 | ~2,430 |
| TypeScript (`.ts`, incl. `.svelte.ts`) | 37 | ~1,910 |
| SCSS / CSS | 2 | ~270 |
| Markdown | 8 | ~420 |
| HTML (`app.html` + 2 design mockups) | 3 | ~210 |
| JSON (config, drizzle snapshot) | 6 | ~300 |
| SQL (drizzle migration) | 1 | 29 |
| JS / YAML / PS1 (config, compose, deploy) | 4 | ~60 |

Largest files: `src/routes/cloud/files/+page.svelte` (563), `components/ListPane.svelte` (346),
`components/PreviewPane.svelte` (258), `cloud/admin/+page.svelte` (244), `files/upload.svelte.ts` (230).

Tests: 5 `bun test` files (`format.test.ts`, `admin-auth.test.ts`, `path-utils.test.ts`,
`siblings.test.ts`, `protected-roots.test.ts`).

## Stack

SvelteKit 2 (Svelte 5 runes) + `adapter-node`, Vite 7, Tailwind 4 + SCSS, Drizzle ORM + Postgres
(`postgres` driver), `webdav` client as storage backend, `unplugin-icons`, Bun as package manager /
test runner. Auth = Tailscale Serve identity headers; `/cloud/admin` = HTTP Basic.

## Top-level layout

```
src/
  hooks.server.ts          global Handle: admin Basic gate + Tailscale identity -> locals
  app.d.ts, app.html
  lib/                     client-safe: webdav.ts, tailscale.ts, upload-constants.ts
  lib/server/              server-only: permissions, db/, chunk-transfer, finalize-upload,
                           upload-state, disk-space, folder-admin, admin-auth, path-utils,
                           protected-roots, safe-path, siblings
  routes/
    +page.svelte, +layout.svelte, layout.css   root (starter placeholder)
    cloud/                 health-check landing, layout.scss, components/Offline.svelte
    cloud/files/           Miller-column file browser + upload client + components/
    cloud/files/upload/{init,chunk}, upload-progress   upload API + SSE
    cloud/file/            raw file streaming GET
    cloud/api/disk-space/  disk usage JSON
    cloud/admin/           Basic-auth admin dashboard (folder requests, grants)
    cloud/no-access/       denial page
drizzle/                   SQL migration + meta snapshot
docs/adr/                  2 ADRs; docs/agents/ (agent workflow); docs/design/miller/ (HTML mockups)
static/                    robots.txt
```

## Entry points

- `src/hooks.server.ts` — every request.
- Route files under `src/routes/**` (`+page.server.ts`, `+server.ts`, `+page.svelte`).
- `src/lib/server/disk-space.ts` — boot-time side effect (poll timer), imported by the hook.
- Config: `svelte.config.js`, `vite.config.ts`, `drizzle.config.ts`, `compose.yaml` (dev Postgres),
  `deploy.ps1`, `package.json` scripts.

## Existing docs

- `README.md` — one line pointing to `ARCHITECTURE.md`.
- `ARCHITECTURE.md` — detailed (252 lines) but **partly stale**: mentions `lib/server/auth.ts`,
  `db/auth.schema.ts` and a `better-auth` dependency that no longer exist; describes an admin
  dashboard as future work although `cloud/admin` now exists.
- `CONTEXT.md` — domain glossary (Tailscale Identity, Admin, Folder, Grant, General Grant,
  Access Level, Protected Root, Personal Folder, Folder Request).
- `docs/adr/0001` (Tailscale identity over better-auth), `docs/adr/0002` (admin Basic auth).
- `docs/agents/domain.md`, `docs/agents/issue-tracker.md` — agent workflow notes.
- `CLAUDE.md` — issue tracker, domain docs pointer, branching rule.
- `.env.example` — env var names.

## graphify-out

Present (`graph.json`, `GRAPH_REPORT.md`, 445 nodes / 763 edges / 34 communities). Used for this
survey. Graphify's own corpus check notes the repo (~21k words) fits in one context window.
God nodes: `getAccessLevel()`, `finalizeFile()`, `normalizePath()`, `UploadManager`, `getClient()`.
