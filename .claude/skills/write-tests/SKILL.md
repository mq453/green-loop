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
A module path, plus the test command. If the test command is unknown, run `node .claude/skills/write-tests/scripts/detect-test-cmd.mjs` (Node projects) and confirm the detected command with the user before proceeding.

## Steps
1. Read the module and its existing tests. If a checklist from `map-behaviors` exists, use it; otherwise produce one first.
2. Write tests asserting concrete return values, thrown errors, or state changes. Do not assert only "does not throw".
3. Run the test command. Capture the exact command and exit code.
4. On failure, read the failure output, fix the test or the implementation, and re-run. If a failure reveals a production bug, report it instead of silently changing production code.
5. Stop when the command exits 0. Record the green run in `.greenloop/green` with the timestamp and exact command so the commit hook can recognize it.

## Output template
```
Module: <path>
Test file: <path>
Test command: <exact command>
Exit code: <number>
Behaviors covered: <count>
Failures fixed: <count> | <one-line reason per fix>
Production code changed: none | <path + reason>
```
