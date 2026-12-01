# Permissions

**Purpose:** decide `view` / `edit` / none for a (login, path); manage grants; enforce Protected Roots and folder-name rules. Terms: [domain.md](../domain.md).

## Files

- [permissions.ts](../../src/lib/server/permissions.ts) - `isAdmin`, `getAccessLevel`, `hasAccess`, `grantAccess(path, login, access, tx?)`, `revokeAccess`, `listPermissions`, `listGeneralViewOnlyFolders`; re-exports `normalizePath`.
- [path-utils.ts](../../src/lib/server/path-utils.ts) (+ [test](../../src/lib/server/path-utils.test.ts)) - `normalizePath`, `validateFolderName`, `validateFolderPath`.
- [protected-roots.ts](../../src/lib/server/protected-roots.ts) (+ [test](../../src/lib/server/protected-roots.test.ts)) - `PROTECTED_ROOTS` (`/`, `/cloud`), `isProtectedRoot`, `assertEditGrantAllowed`, `assertFolderProvisionAllowed` (these throw).
- [siblings.ts](../../src/lib/server/siblings.ts) (+ [test](../../src/lib/server/siblings.test.ts)) - `visibleSiblings(entries, current, canSee)` with injected `canSee`.
- [folder-admin.ts](../../src/lib/server/folder-admin.ts) - `approveFolderRequest`, `denyFolderRequest`.

## Behavior

- `getAccessLevel`: no login gives null; `isAdmin` gives edit (allowlist is empty, so unreachable); otherwise personal grants (cascade to descendants, segment-aware) plus General Grants (exact folder only, view). Longest folder path wins regardless of rank; rank breaks ties only at equal length. Unknown access strings rank 0.
- About 3 queries per call, uncached; sibling filtering and `deleteMany` fan out one call per path.
- Folder names: single segment, max 64 chars, `[A-Za-z0-9 ._-]`, no leading dot.
- `approveFolderRequest`: validates the admin-edited path, refuses Protected Roots, requires a pending request and a non-existing Folder, creates the WebDAV directory (recursive), then one transaction (folder insert, edit grant, status update). A race after directory creation can leave an orphan directory (noted in its docblock). `denyFolderRequest` silently no-ops for non-pending or unknown ids.

## Gotchas

- `hasAccess` ignores General Grants and ranks; no route uses it.
- A path needs a `folder` row before it can be granted.
- Rename/delete only require some access: see [open-questions.md](../open-questions.md).
