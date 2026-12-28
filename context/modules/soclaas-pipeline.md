# SoCLaaS pipeline

**Purpose:** turn an issue the owner labels `SoClaas-ready` into a reviewed PR. Labelled issues queue and run one at a time. A coding agent (OpenCode on SoCLaaS model `deepseek-v4.1-flash`) builds it on `soclaas/issue-<n>`, tests and the type check run, then Claude Code reviews. Problems go back to the agent for at most three rounds. Spec: GitHub issue #20.

## Files

- [soclaas-queue.yml](../../.github/workflows/soclaas-queue.yml) - the queue. Runs on `SoClaas-ready` labelled/unlabelled, any issue closed, hourly, and when a pipeline run ends; one pass at a time (`concurrency`). Each pass reads every labelled open issue, starts the next one if no run is in progress, and updates each issue's status comment.
- [soclaas.yml](../../.github/workflows/soclaas.yml) - the pipeline for one issue (`workflow_dispatch`, input `issue`, run title `SoCLaaS #<n>`): `gate` reads the issue, then `round1`..`round3`, each skipped once the run has ended, then `next` dispatches the queue.
- [soclaas-round.yml](../../.github/workflows/soclaas-round.yml) - one round, defined once: `code`, `publish`, `check`, `review`, `finish`.
- [decide.ts](../../scripts/soclaas/decide.ts) (+ [test](../../scripts/soclaas/decide.test.ts)) - every decision that needs no model: `planQueue`, `flagSensitive`, `stopReason`, `parseVerdict`, `roundOutcome`, `parseNameStatus`, and a CLI the jobs call (`queue`, `flag`, `files`, `stop`, `outcome`). Jobs always run it from a `main` checkout, never from the agent's branch.
- [opencode.json](../../scripts/soclaas/opencode.json) - OpenCode provider config (passed via `OPENCODE_CONFIG`); sharing and autoupdate off, web fetch denied.
- [agent-prompt.md](../../scripts/soclaas/agent-prompt.md), [review-prompt.md](../../scripts/soclaas/review-prompt.md), [verdict.schema.json](../../scripts/soclaas/verdict.schema.json) - agent instructions, reviewer instructions, reviewer's structured output.

## Jobs and credentials

| Job     | Does                                                                                                                                                                                                       | Credentials                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| queue   | Per labelled issue: author, last labeller and label time, open blockers (`issue_dependencies_summary.blocked_by`), open agent PR. Dispatches the next run, removes labels, writes status comments | actions + issues write, read otherwise        |
| gate    | Reads the issue once (title and body go to every round as inputs); refuses an issue not written by the owner                                                                                              | issues write                                  |
| next    | Dispatches the queue with this run's id, which the queue then ignores as active                                                                                                                            | actions write                                 |
| code    | Runs OpenCode, diffs against the starting commit (excluding `context/graphify-out/`), runs the stop check, uploads the patch                                                                               | `SOCLAAS_API_KEY`, read-only repo             |
| publish | `git apply`, commit, push, create/update the draft PR: flagged files, then every changed file, then a summary placeholder                                                                                  | repo + PR write. No AI, never runs patch code |
| check   | `bun install --frozen-lockfile`, `bun test`, `bun run check` with placeholder build-time env                                                                                                               | none, read-only                               |
| review  | Claude Code from a clean `main`, tools `Read,Grep,Glob` only, issue, `pr.diff` and the PR head (`head/`, `.claude` removed) as files in a separate dir                                                     | `CLAUDE_CODE_OAUTH_TOKEN`, read-only          |
| finish  | Calls `outcome`, fills the PR summary from the verdict's `changes`, `resolution` and `impact`, comments problems and suggestions, marks ready / labels `needs-human` / uploads feedback for the next round | issues + PR write                             |

Versions are pinned in `soclaas-round.yml` (`OPENCODE_VERSION`, `CLAUDE_CODE_VERSION`). Artifacts are named `round-<n>-{patch,pr-diff,check-log,feedback}`.

## Rules

- Queue ([decide.ts](../../scripts/soclaas/decide.ts) `planQueue`): labelled open issues in order of when the label was last added. Not written or labelled by the owner, or already has an open PR from `soclaas/issue-<n>` → refused, label removed. Open blockers → waits, without holding up the issues behind it. The first of the rest starts when no pipeline run is in progress; its label is removed once the run is dispatched. Retry = add the label again.
- Each queued issue has one status comment (marked `<!-- soclaas-status -->`), edited in place: position, the issue running, the issues ahead; or waiting on blockers; or refused; or started, with the run link.
- The issue text is read once, when the run starts; comments are never read.
- How a round ends ([decide.ts](../../scripts/soclaas/decide.ts) `roundOutcome`): agent failed, no changes, stop reason, checks incomplete, or missing/invalid verdict → `needs-human` in any round. Failed checks or blocking findings → next round, or `needs-human` after round 3. Otherwise ready. Non-blocking findings never trigger a round.
- Blocking findings must carry `file`, `line` and `failure`, or the whole verdict is invalid.
- The verdict also carries `changes` (what and why), `resolution` (how it meets the issue, and any criterion it misses) and `impact` (Markdown) for the PR description. `parseVerdict` ignores them, so a missing summary never fails a round; the PR keeps the placeholder between the `<!-- soclaas-summary -->` markers until a review returns one.
- Stop the run (nothing published) if the patch contains the SoCLaaS key or touches `.github/workflows/`.
- Flagged sensitive groups: agent instructions and settings, GitHub configuration (includes `scripts/soclaas/`), deploy script, env files, dependencies, build/lint/database config, migrations, authentication and permissions. Renames flag if either side is sensitive.
- The reviewer must trace every risk it notices and report it in `findings` or drop it, because `impact` never triggers a round. PR #53 passed with an unchecked hang noted only in `impact`.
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
- Only one queue pass runs at a time, and a pass that starts a run waits until the run is listed, so two runs never start together. A newer pending pass replaces an older one; if that drops the pass a finishing run sent, the hourly pass starts the next issue.
- The queue finds the running issue from the run title `SoCLaaS #<n>`; keep `run-name` in step.
- Scheduled and `workflow_dispatch` runs only use the workflow files on `main`.
- `bun test` skips dot-directories, which is why the module lives in `scripts/`, not `.github/`.
- "Clean" does not prove a change works; existing tests do not cover permissions, uploads, routes or the UI.
- The agent holds the SoCLaaS key in its job and could leak it over the network; the patch check only catches the key written out in full.
- Read flagged files before installing, building or running an agent branch locally.
- Lint is not a check (it already fails across the repo).
