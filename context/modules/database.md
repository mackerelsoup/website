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

- `0000` is a baseline. A database created via `db:push` must have it marked as applied before `db:migrate`, or 0000 runs again and fails because the tables exist. Drizzle only compares `created_at` with `when` in [_journal.json](../../drizzle/meta/_journal.json); the hash is not checked:

  ```sql
  CREATE SCHEMA IF NOT EXISTS drizzle;
  CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint);
  INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
  SELECT '0000_rich_dust (baseline)', 1789786451422
  WHERE NOT EXISTS (SELECT 1 FROM drizzle.__drizzle_migrations);
  ```
- [0001](../../drizzle/0001_database_integrity.sql) deletes the legacy NULL-login grants and drops `folder.label`. Deploy the matching code first: versions before #48 need those grants to open `/cloud`, and older code still selects `label`.
- Scripts: [conventions.md](../conventions.md).
