# Verification record — greenloop v0.1

Date: 2026-12-23. Environment: Windows, Node v24.22.1, npm 11.19.1, git 2.56.0.windows.4, Claude Code CLI 2.1.355. `claude auth status` reported `loggedIn: false`, so no signed-in Claude Code session could be started. A local mock Anthropic Messages API was used for CLI integration tests; it is not a Claude model. Python 3.8.10 is installed but is not used by the product scripts.

## 1. Format references checked

The component formats were checked against the official Claude Code docs on 2026-12-23:

- Skills and commands: https://code.claude.com/docs/en/skills
- Hooks: https://code.claude.com/docs/en/hooks
- Subagents: https://code.claude.com/docs/en/sub-agents
- Memory / CLAUDE.md: https://code.claude.com/docs/en/memory

Design notes:

- Hooks live in `.claude/settings.json`. The repo ships the hook as `settings.hooks.json` so it can be merged into a project that already has a settings file. README step 3 and `docs/install.md` explain the merge.
- `.claude/commands/*.md` is the older command format and still works. `/plan` and `/ship` stay there.
- The hook uses exec form (`command` + `args`) and references the script through `${CLAUDE_PROJECT_DIR}`, as the hooks docs recommend when a path placeholder is used.
- The hook matcher is `Bash|PowerShell` so a Windows session using the PowerShell tool is covered too.
- Skill frontmatter has only `name` and `description`. Agents add `tools` and `model`. Commands use `description`, `argument-hint`, and `allowed-tools`.

## 2. Test fixture

`sandbox/price.js` exports `total(items, taxRate = 0)` with normal, boundary, and error behavior. `sandbox/package.json` sets `"test": "node --test"`. The fixture lives outside the free repo because it is test scaffolding, not a shipped component.

Baseline with no test file:

```
$ npm test
> greenloop-sandbox@1.0.0 test
> node --test

ℹ tests 0
ℹ suites 0
ℹ pass 0
ℹ fail 0
...
exit=0
```

## 3. Component results

### `map-behaviors` (skill)

- Task: produce a behavior checklist for `sandbox/price.js`.
- Command: followed the SKILL.md steps manually (no signed-in Claude Code session available).
- Key output:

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

- Conclusion: the procedure produces a concrete checklist; the definition was accepted by the Claude Code validator. Automatic triggering by `description` still needs a real-model session.

### `write-tests` (skill) and `detect-test-cmd.mjs` (script)

- Task: write tests for `price.js`, run the suite, iterate to exit code 0.
- Command: `npm test` in `sandbox/`; the test command was detected with `node ../free/.claude/skills/write-tests/scripts/detect-test-cmd.mjs`.
- Key output:

```
$ node .claude/skills/write-tests/scripts/detect-test-cmd.mjs
npm test  # scripts.test = "node --test"
exit=0

$ npm test
✔ normal: sums item prices with no tax
✔ normal: applies tax rate and rounds to 2 decimals
✔ boundary: empty array returns 0
✔ error: non-array items throws TypeError
✔ error: negative taxRate throws RangeError
ℹ tests 5
ℹ pass 5
ℹ fail 0
exit=0
```

- Marker format written by the workflow: `PASS 2026-12-23T02:10:00+08:00 npm test`.
- Conclusion: real green run, exit code 0; no production code was changed. The skill now refuses to fix production code without explicit approval and stops after two failed fix attempts. Automatic skill triggering still needs a real-model session.

### `review-tests` (skill)

- Task: audit the 5 tests for weak assertions, missing edge cases, and production-code changes.
- Command: read `price.test.js` and `price.js`, then ran `npm test` to confirm the exit code.
- Key output:

```
Verdict: APPROVE
Test command: npm test
Exit code observed: 0
Blocking issues: none
Production code changes in diff: none
```

- Conclusion: the checklist runs against the fixture. Definition accepted by the Claude Code validator. Automatic triggering and real diff review still need a real-model session.

### `test-writer` (agent)

- Task: validate the definition and execute its procedure manually on `price.js`.
- Command: `claude plugin validate` on a temporary harness containing the agents; the same `npm test` run above.
- Key output: validator listed `test-writer` among agents; no component errors.
- Conclusion: definition parses; procedure is the same loop as `write-tests`. Agent tool delegation to `test-writer` was verified with a mock-model CLI test; real-model delegation remains on the checklist.

### `test-reviewer` (agent)

- Task: validate the definition and run its checklist manually on the tests above.
- Command: validator harness plus `npm test` (exit 0).
- Key output: validator listed `test-reviewer` among agents; no component errors.
- Conclusion: definition parses; read-only review checklist is concrete. Agent tool delegation to `test-reviewer` was not directly tested; real-model delegation remains.

### `/plan` (command)

- Task: validate the command definition and run its sequence manually.
- Command: validator harness; manual checklist step.
- Key output: validator listed `plan` under commands; the command stops after the checklist and does not write test code (by instruction).
- Conclusion: definition parses; command expansion was verified with a mock-model CLI test; an end-to-end run remains.

### `/ship` (command)

- Task: validate the command definition and run its sequence manually on `price.js` (map -> write -> review -> marker).
- Command: validator harness; `npm test`; wrote the marker.
- Key output: validator listed `ship` under commands; the marker line was accepted by the hook.
- Conclusion: definition parses; command expansion was verified with a mock-model CLI test; the end-to-end run remains.

### `require-green.mjs` (hook) and `settings.hooks.json`

- Task: validate the hook config, then exercise the script with real hook payloads.
- Config check: `claude plugin validate` accepted a temporary plugin whose `hooks/hooks.json` was this repo's `settings.hooks.json`; it parsed the handler as:

```
event=PreToolUse
matcher=Bash|PowerShell
type=command
command=node
args=["${CLAUDE_PROJECT_DIR}/.claude/hooks/require-green.mjs"]
exit=0
```

- Payload test: the script was run with JSON on stdin and `CLAUDE_PROJECT_DIR` set to a temporary project. 25 cases passed:

| # | `tool_input.command` | `.greenloop/green` | Exit | Expected |
|---|---|---|---|---|
| 1 | `git commit -m "x"` | missing | 2 | block |
| 2 | `git -C repo commit -m "x"` | missing | 2 | block |
| 3 | `cd repo && git commit -m "x"` | missing | 2 | block |
| 4 | `git add . && git commit -m "x"` | missing | 2 | block |
| 5 | `FOO=1 git commit -m "x"` | missing | 2 | block |
| 6 | `sudo git commit -m "x"` | missing | 2 | block |
| 7 | `bash -c "git commit -m x"` | missing | 2 | block |
| 8 | `bash -c "cd repo && git commit"` | missing | 2 | block |
| 9 | `powershell -Command "git commit -m x"` | missing | 2 | block |
| 10 | `cmd /c "git commit"` | missing | 2 | block |
| 11 | `git --git-dir=.git commit -m "x"` | missing | 2 | block |
| 12 | `npm test` | missing | 0 | allow |
| 13 | `git status` | missing | 0 | allow |
| 14 | `echo "git commit"` | missing | 0 | allow |
| 15 | `echo "a \| git commit"` | missing | 0 | allow |
| 16 | `echo "git add . && git commit"` | missing | 0 | allow |
| 17 | `git tag -m "x \| git commit" HEAD` | missing | 0 | allow |
| 18 | `echo "foo" \| git commit` | missing | 2 | block |
| 19 | `git commit -m "a \| b"` | missing | 2 | block |
| 20 | `git commit-tree HEAD^{tree}` | missing | 0 | allow |
| 21 | `git -c core.editor=true commit -m "x"` | missing | 2 | block |
| 22 | `git --no-pager commit -m "x"` | missing | 2 | block |
| 23 | `git commit -m "x"` | valid `PASS` line | 0 | allow |
| 24 | `git commit -m "x"` | file with `green` | 2 | block |
| 25 | `git commit -m "x"` | empty file | 2 | block |

- Key deny output for case 1:

```
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: no green test run recorded. Run /ship <file> or the write-tests skill until the test command exits 0, then commit."}}
exit=2
```

- Key deny output for an invalid marker (case 24):

```
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: .greenloop/green exists but does not contain a valid PASS record. Rerun /ship <file> and commit after the marker is rewritten."}}
exit=2
```

- Conclusion: the allow/deny branches work, including compound commands, shell wrappers, quote-aware separator handling, and invalid markers. The hook config is accepted by the Claude Code validator. Claude Code fired the hook on a scripted Bash tool call in the mock-model CLI test (deny and allow); real-model commit calls remain on the checklist.

### `CLAUDE.md` (template)

- Command: `node`/`Get-Content` structural check; the file is 18 lines with 5 workflow rules, under the 200-line memory guideline.
- Conclusion: concrete rules with a fill-in test command. The rules were included in the mock CLI request; a real session start uses the same file.

## 4. Claude Code CLI component validation

Command (temporary plugin harness; not the shipped install path):

```bash
claude plugin validate <temp-plugin-dir> --json
```

Result:

```
success: true
skills: greenloop-validate-temp:map-behaviors, greenloop-validate-temp:review-tests, greenloop-validate-temp:write-tests
commands: greenloop-validate-temp:plan, greenloop-validate-temp:ship
agents: greenloop-validate-temp:test-reviewer, greenloop-validate-temp:test-writer
manifest errors: 0
```

The only validator warnings were about the temporary plugin's missing author and icon, which do not apply to this project-level package. This confirms the components parse and register with Claude Code 2.1.355; it does not prove runtime triggering.

## 5. Clean-directory install walkthrough

- Task: create an empty project, follow README steps 1-3 literally, and run the helper scripts.
- Commands and key output:

```
$ cp -r free/.claude my-app/
$ cp free/CLAUDE.md my-app/
$ cp free/settings.hooks.json my-app/.claude/settings.json
# replaced `<fill in, e.g. npm test>` with `npm test`
$ cd my-app
$ node .claude/skills/write-tests/scripts/detect-test-cmd.mjs
npm test  # scripts.test = "node --test"
exit=0
$ npm test
ℹ tests 0
...
exit=0
$ echo '<git commit payload>' | node .claude/hooks/require-green.mjs
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny", ...}}
exit=2
# after writing PASS 2026-12-23T04:35:00+08:00 npm test to .greenloop/green
$ echo '<git commit payload>' | node .claude/hooks/require-green.mjs
exit=0
```

- Conclusion: a clean directory can be set up by following the README. The target project used a 0-test script; that is expected before tests are written.

## 6. Claude Code CLI integration with a mock API

The CLI was run against a local mock of the Anthropic Messages API (fake key, no real model). The mock is not a Claude model; it lets Claude Code exercise its own loading, command expansion, skill invocation, Agent tool, and hooks.

- A request from a project installed from the free repo included the 3 skill descriptions, 2 agent types, 2 command names, the `CLAUDE.md` rules, and tools including `Skill`, `Agent`, and `Bash`.
- `/plan src/price.js` and `/ship src/price.js` expanded their command bodies with the argument substituted.
- `/map-behaviors src/price.js` loaded the skill body.
- A scripted `Agent` tool call started the `test-writer` subagent; its report came back to the main session.
- A scripted `Bash` tool call for `git commit -m "mock commit"` was denied when no marker existed, and allowed (commit created) after a valid marker.
- The `CLAUDE.md` rules were included in the request.

This verifies Claude Code CLI integration for loading, command expansion, direct skill invocation, Agent tool delegation, and hook firing. It does not verify a real Claude model's choices.

## 7. Real-session re-run checklist

These need a signed-in Claude Code session with a real model. Run them in a project with the suite installed and a real test command, then record the observed output.

1. `map-behaviors` auto-triggers by description on "plan tests for <file>".
2. `write-tests` auto-triggers by description on "add tests for <file>".
3. `review-tests` auto-triggers by description before a commit.
4. The real model delegates test writing to `test-writer` and test review to `test-reviewer` via the Agent tool.
5. `/plan <file>` and `/ship <file>` run end-to-end; `/ship` writes the marker after a real exit code 0.
6. The real model does not change production code to make a test pass outside the approved workflow.
7. On Windows, the hook fires for the PowerShell tool on a setup where that tool is enabled.
8. A real Claude Code session shows the components in `/skills` or `/doctor`.

## 8. Deleted components

None. Every component passed its script/config check or was accepted by the Claude Code validator. The runtime-only items above are not deleted; they are explicitly marked unverified.

## 9. Known limitations

- The hook checks for a valid `PASS` record, not that the record is fresh. If code changes after the marker is written, the marker is stale until the workflow reruns. Keep `.greenloop/` in `.gitignore`; a committed marker would be inherited by clones.
- The hook scans shell text heuristically. It is a guard, not a sandbox or security boundary.
- The test-command detector only understands `package.json`. Non-Node projects must set the test command in `CLAUDE.md` themselves.
- Real model behavior inside Claude Code was not verified in the authoring environment; CLI integration with a mock model was.
