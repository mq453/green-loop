# Demo: before vs after

All output below was produced by running the components on `sandbox/price.js`, a small Node module with `total(items, taxRate)`, using Node v24.22.1 and `npm test` = `node --test`. The full record is in [verification.md](verification.md).

## Before: a module with no tests

```
$ npm test
> greenloop-sandbox@1.0.0 test
> node --test

ℹ tests 0
ℹ suites 0
ℹ pass 0
ℹ fail 0
```

A `git commit` attempt is also unguarded: there is no record of a test run, yet nothing stops the commit.

## After: `/plan` checklist -> `/ship` -> hook guard

Behavior checklist produced by `map-behaviors`:

```
Module: sandbox/price.js
Entry points: total
Checklist:
- [N] total | normal | [{price:10},{price:5.5}], 0 -> 15.5
- [N] total | normal | [{price:10}], 0.08 -> 10.8
- [B] total | boundary | [] -> 0
- [E] total | error | null -> TypeError
- [E] total | error | taxRate=-0.1 -> RangeError
```

Test command detected by `detect-test-cmd.mjs`:

```
$ node .claude/skills/write-tests/scripts/detect-test-cmd.mjs
npm test  # scripts.test = "node --test"
```

`npm test` after writing `price.test.js`:

```
$ npm test
✔ normal: sums item prices with no tax
✔ normal: applies tax rate and rounds to 2 decimals
✔ boundary: empty array returns 0
✔ error: non-array items throws TypeError
✔ error: negative taxRate throws RangeError
ℹ tests 5
ℹ pass 5
ℹ fail 0
```

`review-tests` result:

```
Verdict: APPROVE
Test command: npm test
Exit code observed: 0
Blocking issues: none
Production code changes in diff: none
```

Hook guard (`require-green.mjs`) on real stdin payloads:

```
# git commit WITHOUT .greenloop/green
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: no green test run recorded. Run /ship <file> or the write-tests skill until the test command exits 0, then commit."}}
exit=2

# git commit with an invalid marker
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: .greenloop/green exists but does not contain a valid PASS record. Rerun /ship <file> and commit after the marker is rewritten."}}
exit=2

# npm test (non-commit)
exit=0

# git commit WITH a valid PASS marker
exit=0
```

## Scope of this demo

The commands, files, and outputs above were executed locally in this environment. A local mock Anthropic Messages API was also used to run the Claude Code CLI: component loading, command expansion, direct skill invocation, Agent delegation, and hook deny/allow were exercised. That test used a mock model, not Claude. The remaining real-model behavior is listed in [verification.md](verification.md) under "Real-session re-run checklist".
