# Auth and identity

**Purpose:** establish who is calling (Tailscale Identity) and gate the admin dashboard (HTTP Basic). No sessions, login UI or user table ([ADR 0001](../../docs/adr/0001-tailscale-identity-over-better-auth.md), [ADR 0002](../../docs/adr/0002-admin-dashboard-basic-auth.md)).

## Files

- [hooks.server.ts](../../src/hooks.server.ts) - the single `handle`.
- [app.d.ts](../../src/app.d.ts) - `App.Locals.tailscaleIdentity?: { login, name | null }`.
- [admin-auth.ts](../../src/lib/server/admin-auth.ts) (+ [test](../../src/lib/server/admin-auth.test.ts)) - `isAdminRoute(routeId)`, `isValidAdminAuth(header, user, pass)`.
- [tailscale.ts](../../src/lib/tailscale.ts) - `getDevices`, `getOnlineStatus`; unused.

## Behavior

- Admin gate matches on `event.route.id`, so percent-encoded paths cannot bypass it. Failure returns 401 with `WWW-Authenticate: Basic realm="admin"`. Credentials come from `ADMIN_USERNAME` / `ADMIN_PASSWORD`; if either is unset or empty the dashboard is locked for everyone.
- Comparison is constant-time: both sides SHA-256 hashed, both halves evaluated before combining.
- Identity: the headers become `locals.tailscaleIdentity`. When the login header is absent the hook assigns a hardcoded identity (no dev guard), so "no identity" checks elsewhere never fire.
- Dashboard auth does not feed `locals.tailscaleIdentity`.

## Gotchas

- The hook has a commented-out Tailscale OAuth `getAccessToken()` but still imports `TAILSCALE_OAUTH_CLIENT` / `TAILSCALE_OAUTH_PASSWORD` from `$env/static/private`, so they must exist at build time.
- The header trust model breaks if the app is reachable by any path other than `tailscale serve`.
- See [open-questions.md](../open-questions.md): fallback identity, empty `ADMIN_LOGINS`.
