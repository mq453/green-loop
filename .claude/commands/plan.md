---
description: Map the testable behaviors of a module into a checklist before writing tests.
argument-hint: <file-or-module>
allowed-tools: Read, Grep, Glob, Bash
---

Run the `map-behaviors` skill on `$ARGUMENTS`.

1. If `$ARGUMENTS` is empty, take the most recently modified source file from `git diff --name-only`.
2. Produce the checklist exactly in the `map-behaviors` output template.
3. Do not write any test code. Stop after the checklist and ask for confirmation before proceeding to `/ship`.
