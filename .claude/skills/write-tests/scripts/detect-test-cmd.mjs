#!/usr/bin/env node
// Detects the test command from package.json. Prints one line; exits 0 if found, 1 otherwise.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
let pkg;
try {
  pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
} catch {
  console.error('NO_PACKAGE_JSON');
  process.exit(1);
}

const scripts = pkg.scripts || {};
const candidate = scripts.test && scripts.test !== 'echo "Error: no test specified" && exit 1'
  ? scripts.test
  : null;

if (candidate) {
  console.log(`npm test  # scripts.test = "${candidate}"`);
  process.exit(0);
}
console.error('NO_TEST_SCRIPT');
process.exit(1);
