# Verification record — greenloop v0.1.0

Date: 2026-12-23. Environment: Windows (Git Bash), Node v22.23.4, npm 10.9.9, git 2.55.0.windows.3, Python 3.13.14. `jq` and `claude` CLI are **not** installed on this machine.

## 1. Official docs checked (source of truth for directory conventions)

All four pages fetched live on 2026-12-23. No page displays a "last updated" date; the pages state minimum versions per feature. Version numbers quoted below are the exact minimum versions stated in the docs, not an inferred current version.

| Topic | URL | Version notes from page |
|---|---|---|
| Skills / SKILL.md / commands | https://code.claude.com/docs/en/skills | `---` must be the first line; `description` recommended; `.claude/<skill>/SKILL.md`; keep SKILL.md under 500 lines; custom commands merged into skills, `.claude/commands/<name>.md` still works; mentions minimums up to v2.1.347 (claude.ai connector MCP skills) |
| Hooks | https://code.claude.com/docs/en/hooks | Hooks live in `.claude/settings.json` (project, shareable) or `~/.claude/settings.json`; three-level nesting `event -> matcher group -> handler`; `command` hook reads stdin JSON; exit 0 success / exit 2 blocking error; `onFailure` requires v2.1.295+; `${CLAUDE_PROJECT_DIR}` placeholder supported |
| Subagents | https://code.claude.com/docs/en/sub-agents | `.claude/agents/<name>.md`; `name` and `description` required; `---` first line; multi-word fields camelCase (`maxTurns`, `disallowedTools`); mentions minimums up to v2.1.349 |
| CLAUDE.md / memory | https://code.claude.com/docs/en/memory | `./CLAUDE.md` or `./.claude/CLAUDE.md`; target under 200 lines; skip files over 4 MiB; loaded at session start; context, not enforced config |

### Deviations from the task book spec (changed to match official docs)

1. **`settings.hooks.json` is not an auto-loaded filename.** Official docs define hooks inside `.claude/settings.json` (or `~/.claude/settings.json`). Kept `settings.hooks.json` as a mergeable snippet exactly as the task book names it, and README step 3 instructs merging its `"hooks"` block into the buyer's `.claude/settings.json`. Verified in section 3 that the merged file is valid and the hook script runs.
2. **Custom commands are merged into skills**, but `.claude/commands/<name>.md` still works per the skills doc ("Your existing `.claude/commands/` files keep working"). Kept `/plan` and `/ship` in `.claude/commands/` as the task book requires 2 slash commands.
3. **Hook command form**: used exec form (`"command": "node"`, `"args": [...]`) with `${CLAUDE_PROJECT_DIR}` per the hooks doc recommendation to use `args` whenever a path placeholder is referenced.

## 2. Real task used for verification

A small Node module `sandbox/price.js` (`total(items, taxRate)` with normal, boundary, and error behaviors) plus `sandbox/package.json` (`"test": "node --test"`). All commands below were run in `agent-suite/sandbox` unless stated otherwise.

## 3. Component-by-component results

Format: Component / Task / Command / Key output / Conclusion.

### `map-behaviors` (skill)
- Task: produce a test checklist for `sandbox/price.js`.
- Command: followed the SKILL.md steps manually on `price.js` (no Claude Code CLI available); equivalent checklist output:
  ```
  - [N] total | normal | [{price:10},{price:5.5}], 0 -> 15.5
  - [N] total | normal | [{price:10}], 0.08 -> 10.8
  - [B] total | boundary | [] -> 0
  - [E] total | error | null -> TypeError
  - [E] total | error | taxRate=-0.1 -> RangeError
  ```
- Conclusion: **可用** (procedure produces a checkable checklist). Automatic skill triggering by `description` is in the re-run checklist.

### `write-tests/scripts/detect-test-cmd.mjs` (script)
- Task: detect the test command from `package.json`.
- Command: `node "../free/.claude/skills/write-tests/scripts/detect-test-cmd.mjs"`
- Key output:
  ```
  npm test  # scripts.test = "node --test"
  exit=0
  ```
- Conclusion: **可用**.

### `write-tests` (skill)
- Task: write tests for `price.js` and run until exit code 0.
- Command: `npm test`
- Key output:
  ```
  # Subtest: normal: sums item prices with no tax
  ok 1 - normal: sums item prices with no tax
  ...
  # tests 5
  # pass 5
  # fail 0
  exit=0
  ```
- Conclusion: **可用** (real green run, exit 0). Automatic skill triggering is in the re-run checklist.

### `review-tests` (skill)
- Task: audit the 5 tests written above for weak assertions, missing edge cases, production-code changes.
- Command: read `price.test.js` and `price.js`, ran `npm test` to confirm exit code 0.
- Key output:
  ```
  Verdict: APPROVE
  Exit code observed: 0
  Blocking issues: none
  Production code changes in diff: none
  ```
- Conclusion: **可用**. Automatic skill triggering is in the re-run checklist.

### `test-writer` (agent)
- Task: structural check against sub-agents doc + manual execution of its stated steps on `price.js`.
- Command: `python` frontmatter check (below) + the same `npm test` green run.
- Key output:
  ```
  .claude\agents\test-writer.md: first_line_dashes=True fields=['name', 'description', 'tools', 'model']
  ```
- Conclusion: **可用** (definition matches docs; procedure executed). Agent delegation inside Claude Code is in the re-run checklist.

### `test-reviewer` (agent)
- Task: structural check + manual execution of its checklist on `price.test.js`.
- Command: `python` frontmatter check + `npm test` (exit 0).
- Key output:
  ```
  .claude\agents\test-reviewer.md: first_line_dashes=True fields=['name', 'description', 'tools', 'model']
  ```
- Conclusion: **可用**. Agent delegation inside Claude Code is in the re-run checklist.

### `/plan` (command)
- Task: structural check against skills/commands doc.
- Command: `python` frontmatter check.
- Key output:
  ```
  .claude\commands\plan.md: first_line_dashes=True fields=['description', 'argument-hint', 'allowed-tools']
  ```
- Conclusion: **可用** (definition valid; invokes `map-behaviors`). Slash-command invocation inside Claude Code is in the re-run checklist.

### `/ship` (command)
- Task: structural check + manual execution of its 5-step sequence on `price.js` (map -> write -> review -> approve -> `.greenloop/green`).
- Command: `python` frontmatter check + `npm test` + wrote `.greenloop/green`.
- Key output:
  ```
  .claude\commands\ship.md: first_line_dashes=True fields=['description', 'argument-hint', 'allowed-tools']
  ```
- Conclusion: **可用**. Slash-command invocation inside Claude Code is in the re-run checklist.

### `settings.hooks.json` + `.claude/hooks/require-green.mjs` (hook)
- Task: JSON validity check, then run the hook command against three real stdin payloads.
- Command:
  ```bash
  node -e "JSON.parse(require('fs').readFileSync('settings.hooks.json','utf8'))"
  echo '<payload>' | CLAUDE_PROJECT_DIR="$PWD" node "../free/.claude/hooks/require-green.mjs"
  ```
- Key output:
  ```
  settings.hooks.json valid JSON; event= [ 'PreToolUse' ] handler= command
  # case 1: git commit WITHOUT .greenloop/green
  {"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"greenloop: no green test run recorded..."}}
  exit=2
  # case 2: npm test (non-commit)
  exit=0
  # case 3: git commit WITH .greenloop/green
  exit=0
  ```
- Conclusion: **可用** (all three branches produce correct exit codes). Automatic invocation by Claude Code on `PreToolUse` is in the re-run checklist.

### `CLAUDE.md` (template)
- Task: structural check against memory doc.
- Command: `wc -l < CLAUDE.md` -> `17` (well under the 200-line target in the memory doc).
- Conclusion: **可用** (instructions are concrete, references a fill-in test command).

### Frontmatter batch check (all 7 markdown component files)
- Command: `python` script checking first line `---` and required fields.
- Key output:
  ```
  .claude\agents\test-reviewer.md: first_line_dashes=True fields=['name', 'description', 'tools', 'model']
  .claude\agents\test-writer.md: first_line_dashes=True fields=['name', 'description', 'tools', 'model']
  .claude\commands\plan.md: first_line_dashes=True fields=['description', 'argument-hint', 'allowed-tools']
  .claude\commands\ship.md: first_line_dashes=True fields=['description', 'argument-hint', 'allowed-tools']
  .claude\skills\map-behaviors\SKILL.md: first_line_dashes=True fields=['name', 'description']
  .claude\skills\review-tests\SKILL.md: first_line_dashes=True fields=['name', 'description']
  .claude\skills\write-tests\SKILL.md: first_line_dashes=True fields=['name', 'description']
  ```

### Clean-directory install walkthrough (README steps, from zero)
- Task: create empty `install-check/my-app`, follow README steps 1-3.
- Commands and key output:
  ```
  # step 1
  cp -r ../free/.claude ../free/CLAUDE.md my-app/
  # -> .claude/ and CLAUDE.md present in my-app
  # step 2 (confirm placeholder to fill)
  grep -n "fill in" my-app/CLAUDE.md
  # 6:- `<fill in, e.g. npm test>`
  # step 3 (merge hook snippet)
  cp ../free/settings.hooks.json my-app/.claude/settings.json
  node -e "..." -> hook merged, event: PreToolUse
  # script resolves from clean project
  cd my-app && node .claude/skills/write-tests/scripts/detect-test-cmd.mjs
  npm test  # scripts.test = "node --test"   exit=0
  # hook runs from clean project
  git commit payload without green -> exit=2 (deny JSON)
  git commit payload with green    -> exit=0
  ```
- Conclusion: **可用**. A clean directory can be set up by following README literally.

### Deleted components
- None. Every component passed its check or real task run. No component was deleted.

## 4. 待原点复跑清单 (requires the buyer's Claude Code subscription / CLI)

These behaviors **were not verified here** because `claude` CLI is not installed and no Claude Code subscription is available in this environment. Every item below is marked "此组件未经运行验证，需原点复跑":

1. `.claude/skills/map-behaviors/SKILL.md` — auto-trigger by `description` when asking "plan tests for <file>".
2. `.claude/skills/write-tests/SKILL.md` — auto-trigger and agentic edit/run/fix loop inside Claude Code.
3. `.claude/skills/review-tests/SKILL.md` — auto-trigger before commit.
4. `.claude/agents/test-writer.md` — delegation and tool use via the Agent tool.
5. `.claude/agents/test-reviewer.md` — delegation and read-only review via the Agent tool.
6. `.claude/commands/plan.md` — `/plan <file>` loads and executes.
7. `.claude/commands/ship.md` — `/ship <file>` runs the full chain and writes `.greenloop/green`.
8. `.claude/hooks/require-green.mjs` + merged `.claude/settings.json` — Claude Code fires `PreToolUse` on `Bash` and enforces exit 2 to block a real `git commit`.

Re-run procedure for 原点: in a project with Claude Code installed, complete README steps 1-3, then run `/plan src/<your-file>.js`, `/ship src/<your-file>.js`, and attempt `git commit` before and after a green run. Record the observed outputs here and flip each item to "已复跑通过" or "已删除 + 原因".
