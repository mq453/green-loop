#!/usr/bin/env node
// PreToolUse hook: block git commits unless a green test run is recorded in .greenloop/green.
// Reads the hook JSON payload from stdin. Exits 2 (blocking) when a commit is attempted without a valid PASS record.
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
if (!isGitCommit(command)) {
  process.exit(0); // not a commit: no decision
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const marker = resolve(projectDir, '.greenloop/green');
const markerExists = existsSync(marker);
let record = '';
try {
  record = readFileSync(marker, 'utf8');
} catch {
  record = '';
}

if (!/^\s*PASS\s+\d{4}-\d{2}-\d{2}T/.test(record)) {
  deny(
    markerExists
      ? 'greenloop: .greenloop/green exists but does not contain a valid PASS record. Rerun /ship <file> and commit after the marker is rewritten.'
      : 'greenloop: no green test run recorded. Run /ship <file> or the write-tests skill until the test command exits 0, then commit.'
  );
}

process.exit(0);

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason
      }
    }) + '\n'
  );
  process.exit(2);
}

function stripQuotes(value) {
  return value.replace(/^["']|["']$/g, '');
}

// Split shell input on command separators outside quotes, so quoted text such as
// `echo "run git add . && git commit"` is not mistaken for a commit.
function splitSegments(input) {
  const segments = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      current += ch;
      if (ch === quote && input[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === ';' || ch === '\n' || ch === '\r') {
      segments.push(current);
      current = '';
      continue;
    }
    if (ch === '&' && input[i + 1] === '&') {
      segments.push(current);
      current = '';
      i++;
      continue;
    }
    if (ch === '|' && input[i + 1] === '|') {
      segments.push(current);
      current = '';
      i++;
      continue;
    }
    if (ch === '|') {
      segments.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  segments.push(current);
  return segments;
}

// True when any shell segment contains `git ... commit`, including `cd repo && git commit`
// and shell wrappers such as `bash -c "git commit"`. This is a guard, not a shell parser.
function isGitCommit(input, depth = 0) {
  if (depth > 4) return false;
  const segments = splitSegments(input);
  for (const raw of segments) {
    const segment = raw.trim();
    if (!segment) continue;
    const tokens = segment.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
    let i = 0;
    while (i < tokens.length) {
      const token = stripQuotes(tokens[i]);
      if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(token)) {
        i++;
        continue;
      }
      if (['sudo', 'command', 'env', 'time', '&'].includes(token)) {
        i++;
        continue;
      }
      break;
    }
    if (i >= tokens.length) continue;

    const first = stripQuotes(tokens[i]);
    if (['bash', 'sh', 'zsh', 'dash', 'pwsh', 'powershell', 'cmd'].includes(first)) {
      const flagIndex = tokens.findIndex((token, index) => {
        if (index <= i) return false;
        const value = stripQuotes(token);
        const lower = value.toLowerCase();
        return value === '-c' || lower === '-command' || lower === '/c' || /^-[a-z]*c[a-z]*$/i.test(value);
      });
      if (flagIndex > i && flagIndex + 1 < tokens.length) {
        const nested = tokens.slice(flagIndex + 1).map(stripQuotes).join(' ');
        if (isGitCommit(nested, depth + 1)) return true;
      }
    }

    if (first !== 'git') continue;
    let j = i + 1;
    while (j < tokens.length) {
      const token = stripQuotes(tokens[j]);
      if (token === 'commit') return true;
      if (['-C', '-c', '--git-dir', '--work-tree', '--namespace'].includes(token)) {
        j += 2;
        continue;
      }
      if (token.startsWith('-')) {
        j++;
        continue;
      }
      break;
    }
  }
  return false;
}
