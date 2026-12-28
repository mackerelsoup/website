# Conventions

## Stack

SvelteKit 2 + Svelte 5 runes, `adapter-node` ([svelte.config.js](../svelte.config.js)), Vite 7 ([vite.config.ts](../vite.config.ts)), Tailwind 4 + SCSS, Drizzle + Postgres, `webdav` client, Bun for package management and tests ([package.json](../package.json)).

## Code patterns

- Identity is `locals.tailscaleIdentity?.login`; every route calls `getAccessLevel` itself.
- Pages deny via 303 to `/cloud/no-access`; actions and endpoints use `fail` / `error` / status codes.
- Paths go through `normalizePath`; folder names through `validateFolderName` / `validateFolderPath`. Validators return `{ ok, ... }` unions; policy `assert*` functions throw user-presentable `Error`s, which the admin actions convert to `fail(400)`.
- Dependency injection for testability: `search` and `holds` take `list` and `canSee`; `prepareDownload` takes storage and `canView`; `grantAccess` takes a `tx`; `deleteManyItems` takes `del`; `validateRenameAllowed` takes `isRegisteredFolder`.
- Idempotency: `createChunkTransfer` returns existing entries for their owner (null for another login's id), `claimFinalize` is a sync flag, `markDone` keeps a tombstone, approve uses a status-guarded UPDATE and `onConflictDoNothing`.
- Cleanup is opportunistic (on upload init), not timer-based.
- Server-only code lives in `src/lib/server/`; client-safe shared code in `src/lib/`.

## Svelte 5

Runes throughout: `$props`, `$state`, `$derived`, `$effect`, `$effect.pre`, `$bindable`. Callback props named `onxxx`. Reactive classes live in `.svelte.ts` ([upload.svelte.ts](../src/routes/cloud/files/upload.svelte.ts)). Sets in `$state` are replaced, not mutated. Components are PascalCase.

## Styling

Scoped `<style lang="scss">` with CSS custom properties; Tailwind is imported ([layout.css](../src/routes/layout.css)) but utility classes appear mainly in Offline.svelte. Two looks: global tokens in layout.css (admin, no-access), and the file pages' dark brown with brass accents, in [files.scss](../src/lib/cabinet/files.scss) and the components. Icons are SVG paths in [icons.ts](../src/lib/cabinet/icons.ts), no icon library. Phone layout below 760 px. Prettier: tabs, single quotes, no trailing commas, width 100 ([.prettierrc](../.prettierrc)); some files are mixed. ESLint flat config: [eslint.config.js](../eslint.config.js).

## Testing

`bun test`, pure functions only. Existing: [admin-auth.test.ts](../src/lib/server/admin-auth.test.ts), [access-resolution.test.ts](../src/lib/server/access-resolution.test.ts), [path-utils.test.ts](../src/lib/server/path-utils.test.ts), [protected-roots.test.ts](../src/lib/server/protected-roots.test.ts), [cabinet-index.test.ts](../src/lib/server/cabinet-index.test.ts), [tree.test.ts](../src/lib/server/tree.test.ts), [model.test.ts](../src/lib/cabinet/model.test.ts), [download.test.ts](../src/lib/server/download.test.ts), [bulk-delete.test.ts](../src/lib/server/bulk-delete.test.ts), [rename-guard.test.ts](../src/lib/server/rename-guard.test.ts), [upload-state.test.ts](../src/lib/server/upload-state.test.ts), [upload-progress.test.ts](../src/lib/server/upload-progress.test.ts), [chunk-transfer.test.ts](../src/lib/server/chunk-transfer.test.ts), [form-id.test.ts](../src/lib/server/form-id.test.ts), [upload-constants.test.ts](../src/lib/upload-constants.test.ts), [upload-conflict.test.ts](../src/lib/upload-conflict.test.ts), [format.test.ts](../src/routes/cloud/files/format.test.ts) (not `formatDuration`). Pipeline decisions: [decide.test.ts](../scripts/soclaas/decide.test.ts); `bun test` skips dot-directories, so testable code must not live under `.github/`. Pure functions must not import `$lib/server/db` (or anything that does): bun cannot resolve SvelteKit's `$env` modules. Not tested: `loadGrants` and the other DB-facing permission code, upload pipeline, webdav, folder-admin, routes.

## Scripts (package.json)

`dev`, `build`, `preview`, `check`, `lint` (prettier check + eslint), `format`, `test` (`bun test`), `db:start` (docker compose up), `db:push`, `db:generate`, `db:migrate`, `db:studio`. Deploy: [deploy.ps1](../deploy.ps1).

## Environment variable names

| Name | Use | Read |
|---|---|---|
| `DATABASE_URL` | Postgres | runtime |
| `WEBDAV_URL`, `WEBDAV_PASSWORD` | storage | build-time (static) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | dashboard Basic auth | runtime |
| `ORIGIN` | adapter-node | runtime |
| `SOCLAAS_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN` | Actions secrets for the [SoCLaaS pipeline](modules/soclaas-pipeline.md) | CI |
| `OPENCODE_CONFIG` | points OpenCode at [opencode.json](../scripts/soclaas/opencode.json) | CI |

Leftovers in [.env.example](../.env.example): `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
