# Installation details

greenloop is a local file package. It needs no account, server, or database.

## Requirements

- Claude Code.
- Node.js 18+ (the hook and the test-command detector are `.mjs` files).
- A test command in the project you are installing into. The workflow runs that command; it does not supply a test framework.

## 1. Copy the files

From the greenloop repo, copy `.claude/` and `CLAUDE.md` into the root of the target project.

macOS / Linux / Git Bash:

```bash
cp -r .claude CLAUDE.md /path/to/your-project/
```

PowerShell:

```powershell
Copy-Item -Recurse .claude C:\path\to\your-project\
Copy-Item CLAUDE.md C:\path\to\your-project\
```

The copied files are:

- `.claude/skills/` (3 skills)
- `.claude/agents/` (2 agents)
- `.claude/commands/` (2 commands)
- `.claude/hooks/require-green.mjs`
- `CLAUDE.md`

This copy does **not** include a `.claude/settings.json`, so it will not overwrite one you already have.

## 2. Set the test command

In the target project's `CLAUDE.md`, replace:

```text
<fill in, e.g. npm test>
```

with the command that actually runs the project's tests. Run it once in a terminal and confirm it exits 0.

If the target project is a git repository, add `.greenloop/` to its `.gitignore`. The green marker is local state; committing it would let a fresh clone commit without running tests.

## 3. Add the commit guard

The guard is a `PreToolUse` hook that runs `require-green.mjs` before Bash or PowerShell tool calls. Committing is denied unless `.greenloop/green` contains a line starting with `PASS` and an ISO date.

### No existing `.claude/settings.json`

Copy the snippet into place:

```bash
cp settings.hooks.json .claude/settings.json
```

PowerShell:

```powershell
Copy-Item settings.hooks.json .claude\settings.json
```

### Existing `.claude/settings.json`

Do not replace the whole file. Merge the `hooks.PreToolUse` entry from `settings.hooks.json` into your existing `hooks` object. Add the handler to the existing `PreToolUse` array, or add a new matcher group for `Bash|PowerShell`.

The handler to add is:

```json
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/require-green.mjs"]
}
```

If your file already has a `"PreToolUse"` key, add another object to that array:

```json
{
  "matcher": "Bash|PowerShell",
  "hooks": [
    {
      "type": "command",
      "command": "node",
      "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/require-green.mjs"]
    }
  ]
}
```

A malformed `settings.json` disables the hook. Validate the JSON after editing:

```bash
node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json', 'utf8'))"
```

## 4. Check it loads

Start Claude Code in the project and type `/plan <your-file>.js`. You should get a behavior checklist, not test code. Then ask for a commit before any test run; the hook should deny it.

The hook requires Node.js on `PATH`. If Node is missing, the hook cannot run; install Node before relying on the guard.

## Uninstall

1. Remove `.claude/skills/map-behaviors`, `.claude/skills/write-tests`, `.claude/skills/review-tests`, `.claude/agents/test-writer.md`, `.claude/agents/test-reviewer.md`, `.claude/commands/plan.md`, `.claude/commands/ship.md`, and `.claude/hooks/require-green.mjs`.
2. Remove the `PreToolUse` entry for `require-green.mjs` from `.claude/settings.json` (or delete the file if it only contains that hook).
3. Remove the `CLAUDE.md` rules you copied in, if you do not want to keep them.
4. Remove `.greenloop/` if you do not want the local marker.
