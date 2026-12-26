# Database

**Purpose:** Postgres via Drizzle holds authorization data only.

## Files

- [db/index.ts](../../src/lib/server/db/index.ts) - `postgres` client and Drizzle instance; throws at import if `DATABASE_URL` is unset.
- [db/schema.ts](../../src/lib/server/db/schema.ts), [drizzle.config.ts](../../drizzle.config.ts), [0000_rich_dust.sql](../../drizzle/0000_rich_dust.sql), [compose.yaml](../../compose.yaml) (dev DB).

## Tables

| Table | Notes |
|---|---|
| `folder` | `id`, `path` (unique, normalized), `label` (nullable, unused), `created_at` |
| `folder_permission` | `folder_id` FK (cascade), `tailscale_login` (rows with NULL login are legacy and ignored by access resolution), `access` text (`view`/`edit` by convention, no check), unique `(folder_id, tailscale_login)` |
| `folder_request` | `tailscale_login`, `requested_name`, `status` (pending/approved/denied by convention); partial unique index allows one pending request per login |

## Gotchas

- NULL logins are distinct in Postgres, so duplicate legacy NULL-login rows on one folder are not prevented (they are ignored by access resolution).
- Only one baseline migration; its header says a database created via `db:push` must have 0000 marked as applied before `drizzle-kit migrate`.
- Scripts: [conventions.md](../conventions.md).
