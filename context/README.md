# Codebase context

Single source of truth for agents working in this repo (`zt`): a SvelteKit file drive backed by WebDAV, reachable only over Tailscale, with per-folder access control in Postgres. Where this folder disagrees with [ARCHITECTURE.md](../ARCHITECTURE.md), trust this folder (contradictions are logged in [open-questions.md](open-questions.md)).

## Files

| File | Contents |
|---|---|
| [architecture.md](architecture.md) | System overview, request flow, upload pipeline, in-memory state, deployment |
| [domain.md](domain.md) | Glossary and business rules (access resolution, protected roots, folder requests) |
| [conventions.md](conventions.md) | Code patterns, styling, runes, tests, scripts, env var names |
| [decisions.md](decisions.md) | Decisions stated in ADRs, docs or code comments, with sources |
| [open-questions.md](open-questions.md) | Uncertainties, contradictions, dead code, suspected bugs and risks |
| [modules/auth-and-identity.md](modules/auth-and-identity.md) | Hook, Tailscale identity, admin Basic auth |
| [modules/permissions.md](modules/permissions.md) | Access resolution, grants, protected roots, path validation |
| [modules/storage-webdav.md](modules/storage-webdav.md) | WebDAV wrapper, download proxy |
| [modules/upload-pipeline.md](modules/upload-pipeline.md) | Chunked upload server and client |
| [modules/file-browser-ui.md](modules/file-browser-ui.md) | Miller-column browser, keyboard model, components |
| [modules/admin-dashboard.md](modules/admin-dashboard.md) | `/cloud/admin` requests and grants |
| [modules/disk-space.md](modules/disk-space.md) | `df` poller, API, DiskGauge |
| [modules/database.md](modules/database.md) | Drizzle schema, migration, tooling |
| [modules/soclaas-pipeline.md](modules/soclaas-pipeline.md) | Labelled issue → agent-built, reviewed PR (GitHub Actions) |

`_survey.md` and `_raw/` are working notes used to build this folder. They are not authoritative.

## How to use

1. Read this README, then [architecture.md](architecture.md).
2. Read the module doc for the area you will touch; use [domain.md](domain.md) for terms and rules.
3. Check [open-questions.md](open-questions.md) before relying on behavior that looks odd.

## How to keep it updated

- When a change affects architecture, interfaces, conventions or decisions, update the relevant file here in the same change.
- Refresh the code graph with `graphify update .`. The graph lives in `context/graphify-out/` (via the `GRAPHIFY_OUT` env var set in `.claude/settings.json`).
- Only link paths that exist; describe rather than paste code; never record secrets or env values (names only).
