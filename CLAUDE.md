# Project rules (greenloop template)

Copy this file to the root of your project and fill in the test command.

## Test command
- `<fill in, e.g. npm test>`

## Workflow
1. Before writing tests for a module, list its testable behaviors (normal / boundary / error).
2. Assert concrete return values, errors, or state changes. Never assert only "does not throw".
3. Run the test command and record the exact command and exit code. Do not claim green without exit code 0.
4. Do not change production code to make a failing test pass. Report the suspected bug instead.
5. Write one line to `.greenloop/green` — `PASS <ISO-8601 timestamp> <exact test command>` — only after exit code 0. If the command fails twice, stop and report.

## Conventions
- Keep tests next to the module they cover, or in the project's existing test directory.
- One behavior per test; name the test after the behavior, not the implementation.
- Add `.greenloop/` to `.gitignore`; the green record is local state, not source.
