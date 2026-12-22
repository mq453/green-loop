# greenloop

A small Claude Code workflow that turns one existing module into a passing test suite.

## The problem

Adding tests to an old module is the same loop every time: list what it should do, write assertions, run the suite, fix failures, and check you did not change production code to make a red test green. Done by hand, it is easy to skip a step or say "done" without reading the exit code.

greenloop gives Claude Code one fixed procedure for that loop, plus a `PreToolUse` hook that refuses `git commit` when no valid green run has been recorded.

## Install (3 steps)

Requires Claude Code, Node.js 18+, and a project with a test command.

1. Copy `.claude/` and `CLAUDE.md` into the root of your project:
   ```bash
   cp -r .claude CLAUDE.md /path/to/your-project/
   ```
   PowerShell:
   ```powershell
   Copy-Item -Recurse .claude C:\path\to\your-project\
   Copy-Item CLAUDE.md C:\path\to\your-project\
   ```
2. Open `CLAUDE.md` and replace `<fill in, e.g. npm test>` with your real test command. Run that command once before starting Claude Code.
3. Add the commit guard. If your project has no `.claude/settings.json`, copy the snippet:
   ```bash
   cp settings.hooks.json .claude/settings.json
   ```
   If it already has one, merge the `hooks.PreToolUse` entry from `settings.hooks.json` into it instead of replacing the file. Details are in [docs/install.md](docs/install.md).

## Components

| Name | What it does | How to use |
|---|---|---|
| `map-behaviors` (skill) | Lists normal, boundary, and error behaviors as a checklist | `/plan <file>`, or "plan tests for <file>" |
| `write-tests` (skill) | Writes tests, runs the suite, fixes failures until exit code 0 | "add tests for <file>", "make <file> green" |
| `review-tests` (skill) | Read-only audit for weak assertions, missing edge cases, production-code changes | "review the tests", before commit |
| `test-writer` (agent) | Runs the write-and-fix loop and writes the marker | Delegate a test-writing task |
| `test-reviewer` (agent) | Read-only reviewer; reports blocking issues and the observed exit code | Delegate a test review |
| `/plan` (command) | Runs `map-behaviors` on a file and stops at the checklist | `/plan <file>` |
| `/ship` (command) | map -> write -> review, repeats until approved, records green | `/ship <file>` |
| `require-green` (hook) | Blocks `git commit` when `.greenloop/green` has no valid `PASS` record | `PreToolUse` on Bash/PowerShell |

Typical use: `/plan src/price.js`, check the checklist, then `/ship src/price.js`.

## Verification

Every component was run against a small real Node fixture; the exact commands and outputs are in [docs/verification.md](docs/verification.md). The Claude Code 2.1.355 validator accepted the 3 skills, 2 agents, and 2 commands. The hook was tested on 25 payloads. A local mock Anthropic Messages API was used to run the Claude Code CLI: the components loaded, `/plan` and `/ship` expanded, `/map-behaviors` loaded, a `test-writer` delegation worked, and the hook denied and allowed scripted Bash commits. The mock is not Claude; the remaining real-model behaviors are listed in the verification record.

## Limits

- One module and one test command per run. This is not a coverage tool.
- The hook checks for a `PASS` record, not that the record is fresh. Re-run when the code changes. The record is local state; add `.greenloop/` to `.gitignore` so a stale marker is not committed.
- The test-command detector is for Node projects. The rest of the workflow only needs a test command you can run.
- The hook is a guard for you and your agent, not a security boundary.

## Full version

greenloop Full v1.0.0 is available at $49 one-time. It adds 4 skills, 4 subagents, 4 slash commands, an installer, a preflight check, and a Node starter project. See the landing page for the current contents and checkout: <https://mq453.github.io/green-loop/>.

## License

MIT — see [LICENSE](LICENSE).
