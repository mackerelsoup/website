# Database

**Purpose:** Postgres via Drizzle holds authorization data only.

## Files

- [db/index.ts](../../src/lib/server/db/index.ts) - `postgres` client and Drizzle instance; throws at import if `DATABASE_URL` is unset.
- [db/schema.ts](../../src/lib/server/db/schema.ts), [drizzle.config.ts](../../drizzle.config.ts), [0000_rich_dust.sql](../../drizzle/0000_rich_dust.sql), [compose.yaml](../../compose.yaml) (dev DB).

## Tables

| Table | Notes |
|---|---|
| `folder` | `id`, `path` (unique, normalized), `created_at` |
| `folder_permission` | `folder_id` FK (cascade), `tailscale_login` (not null), `access` text (CHECK: `view` or `edit`), unique `(folder_id, tailscale_login)` |
| `folder_request` | `tailscale_login`, `requested_name`, `status` (pending/approved/denied by convention); partial unique index allows one pending request per login |

## Gotchas

- `0000` is a baseline. A database created via `db:push` must have it marked as applied with [baseline.sql](../../drizzle/baseline.sql) before `db:migrate`, or 0000 runs again and fails because the tables exist.
- [0001](../../drizzle/0001_database_integrity.sql) deletes the legacy NULL-login grants and drops `folder.label`. Back up, deploy the matching code and check that `/cloud` opens before migrating: versions before #48 need those grants to open `/cloud`, and older code still selects `label`.
- [deploy.ps1](../../deploy.ps1) does not copy `drizzle/` or `drizzle.config.ts`, so run `db:migrate` from a checkout whose `DATABASE_URL` points at the target database.
- Scripts: [conventions.md](../conventions.md).
