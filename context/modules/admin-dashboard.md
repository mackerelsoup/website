# Admin dashboard

**Purpose:** `/cloud/admin`, gated by HTTP Basic ([ADR 0002](../../docs/adr/0002-admin-dashboard-basic-auth.md)); approve or deny Folder Requests and manage Grants.

## Files

- [+page.server.ts](../../src/routes/cloud/admin/+page.server.ts), [+page.svelte](../../src/routes/cloud/admin/+page.svelte)
- [folder-admin.ts](../../src/lib/server/folder-admin.ts), [permissions.ts](../../src/lib/server/permissions.ts), [protected-roots.ts](../../src/lib/server/protected-roots.ts)

## Interfaces

- Load: `requests` (pending, oldest first), `folders` (sorted by path), `grants` (`id, path, login, access`; a missing folder shows `?`).
- Actions: `approve (id, path)`, `deny (id)`, `revoke (id)`, `grant (path, login, access)`. Errors become `fail(400, { message })`; success returns `{ success: true }`.

## Behavior

- The approve path input is prefilled `/<requestedName>` and editable; the admin-supplied path is what gets provisioned.
- Deny and revoke confirm with browser `confirm()`; a single `pending` flag disables all buttons during a submit. The lists reload after a refusal too, so a request someone else resolved disappears.
- `grant` requires a login. The `view` every identity has on the Protected Roots is built into the code, not a row this dashboard manages.

## Gotchas

- Protection rests entirely on the hook gate; actions have no separate check. Ids go through `parseId` ([form-id.ts](../../src/lib/server/form-id.ts)), which refuses anything that is not a positive `serial`. Approve and deny report a request that is no longer pending; revoking an unknown id still reports success.
