---
description: Write or update tests for a module, run them to green, and audit the result.
argument-hint: <file-or-module>
allowed-tools: Read, Grep, Glob, Write, Edit, Bash
---

Complete the greenloop for `$ARGUMENTS`:

1. If `$ARGUMENTS` is empty, stop and ask for one module path.
2. Run `map-behaviors` to produce the checklist (skip if a checklist already exists in the conversation).
3. Run `write-tests` to implement the tests and iterate until the test command exits 0.
4. Run `review-tests` to audit assertion strength, edge cases, and production-code changes.
5. If the review returns `REQUEST_CHANGES`, fix only the blocking test issues and repeat steps 3-4. If it flags a production-code change, revert that change or ask the user before proceeding; do not expand production edits on your own.
6. On `APPROVE`, write one line to `.greenloop/green`: `PASS <ISO-8601 timestamp> <exact test command>`. Then print the `write-tests` output template followed by the `review-tests` verdict.

Stop and report if the test command fails twice in a row. Do not claim green without an observed exit code 0. Do not write the marker before an observed exit code 0.
