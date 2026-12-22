#!/usr/bin/env node
// PreToolUse hook: block `git commit` unless a green test run was recorded in .greenloop/green.
// Reads the hook JSON payload from stdin. Exits 2 (blocking) when a commit is attempted without green.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let payload = '';
try {
  payload = readFileSync(0, 'utf8');
} catch {
  process.exit(0); // cannot read stdin: no decision, normal permission flow
}

let data;
try {
  data = JSON.parse(payload);
} catch {
  process.exit(0);
}

const command = String(data?.tool_input?.command ?? '');
if (!/^\s*git\s+commit\b/.test(command)) {
  process.exit(0); // not a commit: no decision
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const marker = resolve(projectDir, '.greenloop/green');
if (!existsSync(marker)) {
  const out = {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: 'greenloop: no green test run recorded. Run /ship <file> or write-tests until the test command exits 0, then commit.'
    }
  };
  process.stdout.write(JSON.stringify(out) + '\n');
  process.exit(2);
}
process.exit(0);
