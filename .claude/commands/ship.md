---
description: Write or update tests for a module, run them to green, and audit the result.
argument-hint: <file-or-module>
allowed-tools: Read, Grep, Glob, Write, Edit, Bash
---

Complete the greenloop for `$ARGUMENTS`:

1. Run `map-behaviors` to produce the checklist (skip if a checklist already exists in the conversation).
2. Run `write-tests` to implement the tests and iterate until the test command exits 0.
3. Run `review-tests` to audit assertion strength, edge cases, and production-code changes.
4. If the review returns `REQUEST_CHANGES`, fix the blocking issues and repeat steps 2-3.
5. On `APPROVE`, write the exact test command and timestamp to `.greenloop/green`, then print the `write-tests` output template followed by the `review-tests` verdict.

Stop and report if the test command fails twice in a row. Do not claim green without an observed exit code 0.
