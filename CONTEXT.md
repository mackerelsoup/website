# Website

A shared cloud drive backed by WebDAV, reachable only over the user's Tailscale network. Access is per-person and per-folder: the owner grants specific Tailscale identities view or edit rights to specific folders.

## Language

**Tailscale Identity**:
The `{ login, name }` pair extracted from the `Tailscale-User-Login` / `Tailscale-User-Name` request headers that `tailscale serve` injects. This is the sole notion of "who is making this request" — there is no separate account/credential system.
_Avoid_: User, account

**Admin**:
Whoever holds the `/cloud/admin` dashboard's HTTP Basic credentials (`ADMIN_USERNAME` / `ADMIN_PASSWORD`, [ADR 0002](docs/adr/0002-admin-dashboard-basic-auth.md)). There is no admin notion inside the file browser: capabilities there come from Grants only.
_Avoid_: Owner, superuser

**Folder**:
A path explicitly registered in the database as a grantable unit, distinct from a WebDAV directory — not every directory that exists in the drive is a Folder, only ones an admin has registered for permissioning.
_Avoid_: Directory (that's the raw WebDAV concept; Folder is the permission-boundary concept)

**Grant**:
A row giving one Tailscale Identity a specific access level on a specific Folder. Cascades to descendant folders (a grant on `/family` also covers `/family/photos`).
_Avoid_: Permission, share, general grant

**Access Level**:
`view` or `edit`, ranked `edit` > `view`. When more than one Grant covers the same folder at the same specificity, the higher-ranked one wins; when Grants differ in specificity, the more specific folder path wins regardless of rank.

**Protected Root**:
`/` and `/cloud` — Folders that can never receive an edit Grant or be auto-provisioned onto directly. Every logged-in Tailscale Identity has a built-in `view` right on them, granted in code rather than by a Grant row, so the top-level listings and the Folder Request button are reachable without any Grant; it does not extend below them, and editing or granting at this level is admin-only.
_Avoid_: Root folder

**Personal Folder**:
A Folder provisioned for exactly one Tailscale Identity, who holds `edit` on it. Created only after that identity's Folder Request is approved — never automatically on first visit.

**Folder Request**:
A pending ask from a Tailscale Identity for a Personal Folder under a name they chose, awaiting an Admin's approval or denial. Approval provisions the WebDAV directory, the Folder row, and the edit Grant together.
_Avoid_: Provisioning request 