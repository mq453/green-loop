# Changelog

## v0.1.0 — 2026-12-23

Initial free, open-source release under MIT.

- 3 skills: `map-behaviors`, `write-tests` (with `detect-test-cmd.mjs`), `review-tests`
- 2 subagents: `test-writer`, `test-reviewer`
- 2 slash commands: `/plan`, `/ship`
- 1 `PreToolUse` hook (`require-green.mjs`) + `settings.hooks.json` to block `git commit` when `.greenloop/green` has no valid `PASS` record
- `CLAUDE.md` project rules template
- `docs/install.md`: merge instructions for an existing `.claude/settings.json`, plus uninstall steps
- `docs/verification.md`: component-by-component outputs against a real small Node task; component definitions accepted by Claude Code 2.1.355; runtime-only items listed as a re-run checklist
- Hook tests cover compound commands (`cd repo && git commit`, `git add . && git commit`), shell wrappers, invalid markers, and non-commit commands
- Skills include explicit failure handling and output templates
