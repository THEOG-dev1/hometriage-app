// Copies the emergency check from the package into index.html, which has to
// stay a single file. With --check, only reports whether the two match.
import { readFileSync, writeFileSync } from 'node:fs';

const APP = new URL('../index.html', import.meta.url);
const PACKAGE = new URL('../packages/emergency-red-flags/index.js', import.meta.url);
const BLOCK = /\/\/ <emergency-red-flags>\n[\s\S]*?\/\/ <\/emergency-red-flags>/;

const app = readFileSync(APP, 'utf8');
const source = readFileSync(PACKAGE, 'utf8').match(BLOCK)?.[0];
if (!source || !BLOCK.test(app)) {
  console.error('The <emergency-red-flags> markers are missing.');
  process.exit(1);
}

const updated = app.replace(BLOCK, () => source);
if (updated === app) {
  console.log('index.html is up to date.');
} else if (process.argv.includes('--check')) {
  console.error('index.html is out of date. Run: node scripts/sync-app.mjs');
  process.exit(1);
} else {
  writeFileSync(APP, updated);
  console.log('Updated index.html.');
}
