---
name: map-behaviors
description: Lists the testable behaviors of a source module as a checklist before writing any test. Use when asked to plan tests, list edge cases, or decide what to test for a file.
---

# Map behaviors

Turn one source module into a concrete, checkable behavior list. No tests are written in this step.

## Trigger
- "what should I test in <file>?"
- "plan tests for <file>"
- Before `/plan` or the `write-tests` skill, when the target has no test plan.

## Input
A single module path. If it is omitted, ask for one; do not guess from filenames.

## Steps
1. Read the target module completely. Identify every exported function, class, or entry point.
2. For each entry point, list three categories of observable behavior:
   - Normal: representative valid inputs and their expected outputs.
   - Boundary: empty, zero, minimum, maximum, duplicate, or near-limit inputs.
   - Error: invalid input, missing dependency, thrown exception, rejected promise.
3. Mark side effects (file writes, network, clock, randomness) that a test must isolate.
4. Drop any item that cannot be checked by an assertion. Keep the list under 15 items; split the module if it exceeds that.

## Output template
```
Module: <path>
Entry points: <comma-separated names>
Checklist:
- [N] <function> | <normal|boundary|error> | <input> -> <expected output>
- [S] <side effect> | <how to isolate>
Dropped (not assertable): <item or "none">
```

## Failure handling
- If the path is missing or unreadable, stop and ask for it.
- If the module has no exports or no observable behavior, say so and stop. An empty checklist is a valid result.
- If there are more than 15 items, split the module or group the list by entry point, and state which part this checklist covers.
- If an item cannot be checked by an assertion, move it to `Dropped` with a reason. Do not pad the checklist.
