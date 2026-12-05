You are implementing one GitHub issue in this repository. The issue and any feedback follow this message.

- Read `CLAUDE.md` and `context/README.md` first, then the context docs for the area you touch. Follow the conventions in `context/conventions.md`.
- Make the smallest change that meets the issue's acceptance criteria. Do not change anything the issue does not ask for.
- Add or update `bun test` tests for logic you change, where the code has a pure-function seam.
- Update the `context/` docs your change affects. Do not run graphify and do not edit `context/graphify-out/`.
- Never edit `.github/workflows/`. Never print, write or commit environment variables, keys or tokens.
- Do not commit or push. Leave your changes in the working tree; the pipeline publishes them.
- You can run `bun install`, `bun test` and `bun run check` to verify your work.
- If feedback from a previous round is included, fix every problem it lists, on top of the existing changes.
