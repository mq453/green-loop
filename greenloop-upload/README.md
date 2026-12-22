# greenloop

A small Claude Code workflow that turns one module into a passing test suite.

## The problem

Adding tests to an existing module is repetitive: figure out what to test, write assertions, run the suite, fix failures, and avoid claiming "done" when a test is weak or the command never ran. Doing this by hand each time is slow and easy to skip.

greenloop gives Claude a fixed procedure for that loop, plus a commit hook that refuses `git commit` until a green test run is recorded.

## Install (3 steps)

1. Copy `.claude/` and `CLAUDE.md` from this repo into the root of your project:
   ```bash
   cp -r .claude CLAUDE.md /path/to/your-project/
   ```
2. Open `CLAUDE.md` in your project and replace `<fill in, e.g. npm test>` with your real test command.
3. Merge the hook from `settings.hooks.json` into your project's `.claude/settings.json` (create the file if it does not exist). If you already have a `"hooks"` key, add the `PreToolUse` entry to its array rather than replacing the file. Then run `npm test` once so Claude can see a green result.

Requires Node.js (for the two example scripts) and Claude Code. No account, server, or extra dependency.

## Components

| Name | What it does | Triggers |
|---|---|---|
| `map-behaviors` (skill) | Lists normal, boundary, and error behaviors of a module as a checklist | `/plan <file>`, or "plan tests for <file>" |
| `write-tests` (skill) | Writes tests, runs the suite, fixes failures until exit code 0 | "add tests for <file>", "make <file> green" |
| `review-tests` (skill) | Read-only audit for weak assertions, missing edge cases, production-code changes | "review the tests", before commit |
| `test-writer` (agent) | Executes the write-and-fix loop and records the green run | Delegated for test-writing tasks |
| `test-reviewer` (agent) | Read-only reviewer; reports blocking issues and observed exit code | Delegated for test-review tasks |
| `/plan` (command) | Runs `map-behaviors` on a file, stops at the checklist | `/plan <file>` |
| `/ship` (command) | Runs map → write → review, repeats until approved, records green | `/ship <file>` |
| `require-green` (hook) | Blocks `git commit` when `.greenloop/green` is missing | `PreToolUse` on `Bash` |

Typical use: `/plan src/price.js`, check the checklist, then `/ship src/price.js`.

## Verification

Every component was run against a real small task; commands, outputs, and limits are recorded in [docs/verification.md](docs/verification.md). Items that require a Claude Code subscription to trigger automatically are listed there as a re-run checklist.

## License

MIT — see [LICENSE](LICENSE).
