---
name: review-tests
description: Reviews a test suite for weak assertions, missing edge cases, and production code changed to make tests pass. Use before committing or after write-tests finishes.
---

# Review tests

Read-only audit of a test suite. Never edit files.

## Trigger
- "review the tests"
- Before committing, or after `write-tests` reports green.

## Input
A module path and its test file(s), optionally a `git diff`. If given no command, detect the project test command the same way `write-tests` does and run it once to confirm the reported exit code.

## Steps
1. Check assertion strength: does each test assert a concrete value, error, or state change, or only "does not throw"?
2. Check coverage of the `map-behaviors` checklist: normal, boundary, and error cases.
3. Check isolation: no dependency between tests, no reliance on wall-clock time or unisolated side effects.
4. Check integrity: did the diff modify production code to make a test pass? Flag every such change.
5. Check truthfulness: run the test command and confirm exit code 0 matches the claim.

## Output template
```
Verdict: APPROVE | REQUEST_CHANGES
Test command: <exact command>
Exit code observed: <number>
Blocking issues:
- [file:line] <problem> -> <concrete fix>
Non-blocking suggestions:
- [file:line] <suggestion>
Production code changes in diff: none | <list>
```
If there are zero blocking issues, write `Blocking issues: none`. Do not invent issues.
