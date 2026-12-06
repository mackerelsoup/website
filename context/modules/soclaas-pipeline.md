# SoCLaaS pipeline

**Purpose:** turn an issue the owner labels `SoClaas-ready` into a reviewed PR. A coding agent (OpenCode on SoCLaaS model `x-test-1`) builds it on `soclaas/issue-<n>`, tests and the type check run, then Claude Code reviews. Problems go back to the agent for at most three rounds. Spec: GitHub issue #20.

## Files

- [soclaas.yml](../../.github/workflows/soclaas.yml) - trigger (`issues: labeled`), `gate` job, then `round1`..`round3`, each skipped once the run has ended.
- [soclaas-round.yml](../../.github/workflows/soclaas-round.yml) - one round, defined once: `code`, `publish`, `check`, `review`, `finish`.
- [decide.ts](../../scripts/soclaas/decide.ts) (+ [test](../../scripts/soclaas/decide.test.ts)) - every decision that needs no model: `canStart`, `flagSensitive`, `stopReason`, `parseVerdict`, `roundOutcome`, `parseNameStatus`, and a CLI the jobs call (`start`, `flag`, `files`, `stop`, `outcome`). Jobs always run it from a `main` checkout, never from the agent's branch.
- [opencode.json](../../scripts/soclaas/opencode.json) - OpenCode provider config (passed via `OPENCODE_CONFIG`); sharing and autoupdate off, web fetch denied.
- [agent-prompt.md](../../scripts/soclaas/agent-prompt.md), [review-prompt.md](../../scripts/soclaas/review-prompt.md), [verdict.schema.json](../../scripts/soclaas/verdict.schema.json) - agent instructions, reviewer instructions, reviewer's structured output.

## Jobs and credentials

| Job     | Does                                                                                                                                                                                                       | Credentials                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| gate    | Gathers author, labeller, open blockers (`issue_dependencies_summary.blocked_by`), open agent PR, other active runs; on refusal comments the reason and any runs in progress, then fails the run           | issues write, read otherwise                  |
| code    | Runs OpenCode, diffs against the starting commit (excluding `context/graphify-out/`), runs the stop check, uploads the patch                                                                               | `SOCLAAS_API_KEY`, read-only repo             |
| publish | `git apply`, commit, push, create/update the draft PR: flagged files, then every changed file, then a summary placeholder                                                                                  | repo + PR write. No AI, never runs patch code |
| check   | `bun install --frozen-lockfile`, `bun test`, `bun run check` with placeholder build-time env                                                                                                               | none, read-only                               |
| review  | Claude Code from a clean `main`, tools `Read,Grep,Glob` only, issue, `pr.diff` and the PR head (`head/`, `.claude` removed) as files in a separate dir                                                     | `CLAUDE_CODE_OAUTH_TOKEN`, read-only          |
| finish  | Calls `outcome`, fills the PR summary from the verdict's `changes`, `resolution` and `impact`, comments problems and suggestions, marks ready / labels `needs-human` / uploads feedback for the next round | issues + PR write                             |

Versions are pinned in `soclaas-round.yml` (`OPENCODE_VERSION`, `CLAUDE_CODE_VERSION`). Artifacts are named `round-<n>-{patch,pr-diff,check-log,feedback}`.

## Rules

- Start only if: label is `SoClaas-ready`, author and labeller are the repo owner, no open blockers, no open PR from `soclaas/issue-<n>`, no other run with unfinished jobs. Retry = remove and re-add the label. The issue text is the event payload, so it is fixed at label time; comments are never read.
- How a round ends ([decide.ts](../../scripts/soclaas/decide.ts) `roundOutcome`): agent failed, no changes, stop reason, checks incomplete, or missing/invalid verdict → `needs-human` in any round. Failed checks or blocking findings → next round, or `needs-human` after round 3. Otherwise ready. Non-blocking findings never trigger a round.
- Blocking findings must carry `file`, `line` and `failure`, or the whole verdict is invalid.
- The verdict also carries `changes` (what and why), `resolution` (how it meets the issue, and any criterion it misses) and `impact` (Markdown) for the PR description. `parseVerdict` ignores them, so a missing summary never fails a round; the PR keeps the placeholder between the `<!-- soclaas-summary -->` markers until a review returns one.
- Stop the run (nothing published) if the patch contains the SoCLaaS key or touches `.github/workflows/`.
- Flagged sensitive groups: agent instructions and settings, GitHub configuration (includes `scripts/soclaas/`), deploy script, env files, dependencies, build/lint/database config, migrations, authentication and permissions. Renames flag if either side is sensitive.
- Without a PR, the result comment and `needs-human` label go on the issue.

## Repo setup (owner, before the first run)

- Ruleset on `main`: PR with one approval, owner exempt (admin bypass).
- Settings → Actions → allow GitHub Actions to create pull requests.
- Actions secrets `SOCLAAS_API_KEY` (a separate, revocable key) and `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`).
- Labels `SoClaas-ready` and `needs-human`.
- Check the workflow end to end with a real run on a small issue.

## Gotchas

- Never run `bun` with the agent's checkout as working directory in a job holding credentials: Bun loads `bunfig.toml` from there, and its `preload` runs code. All `decide.ts` calls run from `main/`.
- Workflows set `shell: bash` so pipes fail on error (pipefail); without it a crashed `decide.ts stop` would read as "no stop".
- Rounds 2 and 3 use `!cancelled()`: a round whose checks failed ends in `failure`, which would otherwise skip the next round.
- The one-run check is racy and fails closed: two runs starting together both refuse, with a comment.
- A refused run ends as failed (red), so it never reads as a success; only the refusal comment is posted, not the "start checks failed" one.
- `bun test` skips dot-directories, which is why the module lives in `scripts/`, not `.github/`.
- "Clean" does not prove a change works; existing tests do not cover permissions, uploads, routes or the UI.
- The agent holds the SoCLaaS key in its job and could leak it over the network; the patch check only catches the key written out in full.
- Read flagged files before installing, building or running an agent branch locally.
- Lint is not a check (it already fails across the repo).
