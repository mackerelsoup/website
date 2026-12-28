-- Run once, by hand, on a database created with `db:push`: marks 0000 as applied so that
-- `db:migrate` starts at 0001. created_at must equal `when` of 0000 in meta/_journal.json;
-- Drizzle does not check the hash. Does nothing if any migration is already recorded.
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint);
INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
SELECT '0000_rich_dust (baseline)', 1789786451422
WHERE NOT EXISTS (SELECT 1 FROM drizzle.__drizzle_migrations);
