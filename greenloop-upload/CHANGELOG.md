# Changelog

## v0.1.0 — 2026-12-23

Initial free, open-source release under MIT.

- 3 skills: `map-behaviors`, `write-tests` (with `detect-test-cmd.mjs`), `review-tests`
- 2 subagents: `test-writer`, `test-reviewer`
- 2 slash commands: `/plan`, `/ship`
- 1 `PreToolUse` hook snippet (`settings.hooks.json`) + `require-green.mjs` to block `git commit` without a recorded green test run
- `CLAUDE.md` project rules template
- `docs/verification.md`: component-by-component verification against a real small Node task, plus a re-run checklist for items requiring Claude Code

Directory conventions checked against Claude Code official docs on 2026-12-23; deviations recorded in `docs/verification.md`.
