# Demo: before vs after

All output below is copied verbatim from `docs/verification.md`, produced by running the components on `sandbox/price.js` (a small Node module with `total(items, taxRate)`) with Node v22.23.4 and `npm test` = `node --test`.

## Before: a module with no tests

Command: `npm test`

```
TAP version 13
1..0
# tests 0
# suites 0
# pass 0
# fail 0
```

A `git commit` attempt is also unguarded: there is no record of any test run, yet nothing stops the commit.

## After: `/plan` checklist -> `/ship` -> hook guard

Behavior checklist produced by `map-behaviors`:

```
- [N] total | normal | [{price:10},{price:5.5}], 0 -> 15.5
- [N] total | normal | [{price:10}], 0.08 -> 10.8
- [B] total | boundary | [] -> 0
- [E] total | error | null -> TypeError
- [E] total | error | taxRate=-0.1 -> RangeError
```

Test command detected by `detect-test-cmd.mjs`:

```
npm test  # scripts.test = "node --test"
```

`npm test` after writing `price.test.js`:

```
# Subtest: normal: sums item prices with no tax
ok 1 - normal: sums item prices with no tax
...
# tests 5
# pass 5
# fail 0
# duration_ms 134.1238
exit=0
```

`review-tests` result:

```
Verdict: APPROVE
Exit code observed: 0
Blocking issues: none
Production code changes in diff: none
```

Hook guard (`require-green.mjs`) on three real stdin payloads:

```
# git commit WITHOUT .greenloop/green
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: no green test run recorded. Run /ship <file> or write-tests until the test command exits 0, then commit."}}
exit=2
# npm test (non-commit)
exit=0
# git commit WITH .greenloop/green
exit=0
```

## Scope of this demo

The commands, files, and outputs above were executed locally in this environment. Automatic triggering of skills, agents, slash commands, and hooks inside Claude Code requires a Claude Code subscription and is listed in `docs/verification.md` under "待原点复跑清单" (not yet re-run).
