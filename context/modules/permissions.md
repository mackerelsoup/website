# Permissions

**Purpose:** decide `view` / `edit` / none for a (login, path); manage grants; enforce Protected Roots and folder-name rules. Terms: [domain.md](../domain.md).

## Files

- [access-resolution.ts](../../src/lib/server/access-resolution.ts) (+ [test](../../src/lib/server/access-resolution.test.ts)) - the pure resolution rules: `resolveAccessLevel(grants, login, path)` over grants already loaded with `loadGrants`, including the built-in view on Protected Roots. No database imports, so it is unit-testable.
- [permissions.ts](../../src/lib/server/permissions.ts) - `loadGrants(login)` (personal grants with folder paths, one query), `getAccessLevel`, `grantAccess(path, login, access, tx?)`, `revokeAccess`, `listPermissions`; re-exports `normalizePath`, `resolveAccessLevel`.
- [path-utils.ts](../../src/lib/server/path-utils.ts) (+ [test](../../src/lib/server/path-utils.test.ts)) - `normalizePath`, `hasRawSeparator`, `isSafePath`, `isValidItemName`, `validateFolderName`, `validateFolderPath`. Path security tests: [path-security.test.ts](../../src/lib/server/path-security.test.ts).
- [protected-roots.ts](../../src/lib/server/protected-roots.ts) (+ [test](../../src/lib/server/protected-roots.test.ts)) - `PROTECTED_ROOTS` (`/`, `/cloud`), `isProtectedRoot`, `canModify(level, path)`, `assertEditGrantAllowed`, `assertFolderProvisionAllowed` (these throw).
- [cabinet-access.ts](../../src/lib/server/cabinet-access.ts) - `accessOf(locals)`: `level`, `canSee` and `canEdit` for one request, from a single grant load. Every file page uses it.
- [rename-guard.ts](../../src/lib/server/rename-guard.ts) (+ [test](../../src/lib/server/rename-guard.test.ts)) - `validateRenameAllowed(path, isRegisteredFolder)` with injected folder lookup; refuses renaming a registered Folder.
- [folder-admin.ts](../../src/lib/server/folder-admin.ts) - `approveFolderRequest`, `denyFolderRequest`.

## Behavior

- `getAccessLevel` and `resolveAccessLevel`: no login or `!isSafePath(path)` gives null. The requested path is not trimmed (storage gets it untrimmed); only one trailing slash is stripped. Otherwise: personal grants (cascade to descendants, segment-aware) plus a built-in `view` on the Protected Roots `/` and `/cloud` themselves (code-level, from [protected-roots.ts](../../src/lib/server/protected-roots.ts), exact folder only — it does not reach `/cloud/x`). Longest folder path wins regardless of rank; rank breaks ties only at equal length. Unknown access strings rank 0. Legacy rows with a NULL login in `folder_permission` match no one and are ignored.
- Query pattern: `loadGrants` is one query (personal grants joined to folders). `getAccessLevel` costs one query per call. Multi-path requests — `deleteMany`, the download endpoint, and the file pages, search and folder counts — call `loadGrants` once and resolve every path in memory with `resolveAccessLevel`, so grant queries stay constant as the path count grows.
- Folder names: single segment, max 64 chars, `[A-Za-z0-9 ._-]`, no leading dot.
- Rename refusal: the files-page `rename` action refuses any path that is a registered Folder (a `folder` row, looked up by normalized path) before touching WebDAV; the directory would move while its Grants keep pointing at the old path. Files and plain subdirectories inside a Folder are unaffected — only an exact Folder row blocks a rename. `move` refuses them too. An admin re-provisions if a Folder really must be renamed.
- `approveFolderRequest`: validates the admin-edited path, refuses Protected Roots, requires a pending request and a non-existing Folder, creates the WebDAV directory (recursive), then one transaction (folder insert, edit grant, status update). A race after directory creation can leave an orphan directory (noted in its docblock). `denyFolderRequest` silently no-ops for non-pending or unknown ids.

## Gotchas

- A path needs a `folder` row before it can be granted.
- Rename, delete and deleteMany go through `canModify`: `edit` and not a Protected Root. Rename additionally refuses a registered Folder ([rename-guard.ts](../../src/lib/server/rename-guard.ts)).
- `hasRawSeparator` matches `PATH_SEPARATOR_` without leading underscores on purpose: the placeholder the webdav library inserts for a preceding `/` can supply them.
