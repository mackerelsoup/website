# Domain

Canonical glossary: [CONTEXT.md](../CONTEXT.md). Agent workflow notes: [docs/agents/domain.md](../docs/agents/domain.md).

## Glossary (summary)

| Term | Meaning |
|---|---|
| Tailscale Identity | `{ login, name }` from `Tailscale-User-Login` / `Tailscale-User-Name` headers; the only notion of caller |
| Admin | Whoever holds the `/cloud/admin` dashboard's Basic credentials ([ADR 0002](../docs/adr/0002-admin-dashboard-basic-auth.md)); no file-browser powers |
| Folder | A path registered in the `folder` table as a grantable unit; not every WebDAV directory is one |
| Grant | Row giving one identity an access level on a Folder; cascades to descendants |
| Access Level | `view` or `edit` (edit ranks higher) |
| Protected Root | `/` and `/cloud`; every identity has a built-in code-level `view` on them, exact folder only |
| Personal Folder | Folder provisioned for one identity, who holds `edit` |
| Folder Request | Pending ask for a Personal Folder, awaiting admin approval or denial |

## Business rules

- **Access resolution** (`getAccessLevel`): no login or an unsafe path gives none; personal grants cover the folder and its descendants (segment-aware, `/family` does not cover `/familyphotos`); every logged-in identity gets a built-in `view` on `/` and `/cloud` themselves (from `protected-roots.ts`, in code — no Grant rows); the longest covering path wins regardless of rank; at equal length, edit beats view. See [permissions module](modules/permissions.md).
- **Protected roots**: `/` and `/cloud` can never receive an edit Grant, be provisioned directly, or be renamed or deleted ([protected-roots.ts](../src/lib/server/protected-roots.ts)). The built-in view on them needs no database seeding.
- **Folder requests**: an identity with no personal folder may request one (`requestState` is computed only at `/`; the built-in view is what makes the button visible to a brand-new user). One pending request per login (partial unique index). The admin edits the target path and approves; approval creates the WebDAV directory, the Folder row and an edit Grant together. Denial just sets status. Never auto-provisioned on first visit.
- **Folder names**: single segment, max 64 chars, `[A-Za-z0-9 ._-]`, no leading dot ([path-utils.ts](../src/lib/server/path-utils.ts)).
- **Write operations**: uploads, createFolder, rename, delete and deleteMany need `edit`; rename and delete also refuse Protected Roots, and rename refuses a registered Folder — its Grants point at the exact old path, so an admin re-provisions if a Folder really must be renamed ([rename-guard.ts](../src/lib/server/rename-guard.ts)).
- **Safe paths** ([path-utils.ts](../src/lib/server/path-utils.ts)): requested paths are absolute with no `//`, `.` or `..` segments, double backslash or webdav separator placeholder. A rename target is one such segment, otherwise any character.
- **Admin dashboard** access is separate from Admin identity: HTTP Basic credentials ([ADR 0002](../docs/adr/0002-admin-dashboard-basic-auth.md)).
