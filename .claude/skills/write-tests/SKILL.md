---
name: write-tests
description: Writes unit tests for a module and iterates on failures until the project test command exits 0. Use when asked to add tests, fill test gaps, or make tests pass for a file.
---

# Write tests

Produce a passing test suite for one module, using the project's existing test runner.

## Trigger
- "add tests for <file>"
- "make <file> green"
- After `map-behaviors` has produced a checklist.

## Input
A module path, its optional behavior checklist, and the test command. If the test command is unknown, run `node .claude/skills/write-tests/scripts/detect-test-cmd.mjs` (Node projects), then confirm the detected command with the user before proceeding.

## Steps
1. Read the module and its existing tests. If a checklist from `map-behaviors` exists, use it; otherwise produce one first. Extend existing tests; do not overwrite unrelated ones.
2. Write tests asserting concrete return values, thrown errors, or state changes. Do not assert only "does not throw".
3. Run the exact test command and read the exit code from the tool result. Capture that command and exit code; do not infer either from the output text.
4. On failure, read the failure output. Fix the test assertions or test code and re-run. Do not change production code to make a failing test pass. If a failure reveals a production bug, report the failing input, expected result, and observed result, then stop unless the user explicitly approves a production fix.
5. Stop when the command exits 0. Write `.greenloop/green` with one record: `PASS <ISO-8601 timestamp> <exact test command>` so the commit hook can recognize it.

## Failure handling
- If no test command can be found, stop and ask for one. Do not default to `npm test`.
- If the test runner is missing or the command cannot start, report it and stop. Do not install packages without the user's approval.
- If the command is still failing after two fix attempts, stop and report the remaining failure. Do not weaken assertions just to get green.
- If the module has no test runner at all, propose the smallest setup and ask before adding a framework.
- If production code needs a change to pass, stop and ask. Never make that change silently.

## Output template
```
Module: <path>
Test file: <path>
Test command: <exact command>
Exit code: <number>
Behaviors covered: <count>
Failures fixed: <count> | <one-line reason per fix>
Marker written: .greenloop/green | not written
Production code changed: none | <path + reason>
```
