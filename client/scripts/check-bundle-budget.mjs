#!/usr/bin/env node
/**
 * Bundle budget gate for the Vite client build.
 *
 * Route-level code splitting only stays useful if the entry bundle does not
 * quietly absorb page code again. This script reads dist/index.html to learn
 * which chunks load up front, then fails the build when:
 *   - the entry chunk grows past its budget
 *   - any lazy chunk grows past its budget (a page that should be split)
 *   - the initial download (entry + modulepreloads) grows past its budget
 *   - total JavaScript grows past its budget
 *
 * Run after `npm run build` (wired into `npm run verify` and CI).
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const ASSETS = join(DIST, 'assets');
const KIB = 1024;

const BUDGETS = {
  entry: 200 * KIB,
  // Route-level page chunks should stay small; on-demand vendor chunks (e.g.
  // Firebase auth/firestore, loaded only for Google sign-in) get headroom.
  asyncChunk: 500 * KIB,
  initial: 1100 * KIB,
  total: 2400 * KIB
};

const kb = (bytes) => `${(bytes / KIB).toFixed(1)} kB`;

if (!existsSync(join(DIST, 'index.html')) || !existsSync(ASSETS)) {
  console.error('check-bundle-budget: dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const entryMatch = html.match(/<script[^>]+src="([^"]+\.js)"/);
if (!entryMatch) {
  console.error('check-bundle-budget: could not find the entry script in dist/index.html.');
  process.exit(1);
}

const entryName = basename(entryMatch[1]);
const initialNames = new Set([entryName]);

// Vite emits modulepreload links for every chunk the entry imports statically.
for (const tag of html.match(/<link[^>]*>/g) || []) {
  if (!tag.includes('rel="modulepreload"')) continue;
  const href = tag.match(/href="([^"]+\.js)"/);
  if (href) initialNames.add(basename(href[1]));
}

const chunks = readdirSync(ASSETS)
  .filter((name) => name.endsWith('.js'))
  .map((name) => ({ name, bytes: statSync(join(ASSETS, name)).size }));

const byName = new Map(chunks.map((chunk) => [chunk.name, chunk.bytes]));
const entry = byName.get(entryName);

if (entry === undefined) {
  console.error(`check-bundle-budget: entry chunk ${entryName} is missing from dist/assets.`);
  process.exit(1);
}

const initialBytes = [...initialNames].reduce((sum, name) => sum + (byName.get(name) ?? 0), 0);
const totalBytes = chunks.reduce((sum, chunk) => sum + chunk.bytes, 0);
const asyncChunks = chunks
  .filter((chunk) => !initialNames.has(chunk.name))
  .sort((a, b) => b.bytes - a.bytes);
const largestAsync = asyncChunks[0];

const rows = [
  { label: 'entry chunk', actual: entry, budget: BUDGETS.entry },
  {
    label: `largest async${largestAsync ? ` (${largestAsync.name})` : ''}`,
    actual: largestAsync ? largestAsync.bytes : 0,
    budget: BUDGETS.asyncChunk
  },
  { label: 'initial download', actual: initialBytes, budget: BUDGETS.initial },
  { label: 'total JavaScript', actual: totalBytes, budget: BUDGETS.total }
];

console.log('Bundle budget');
let failed = false;
for (const row of rows) {
  const ok = row.actual <= row.budget;
  if (!ok) failed = true;
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${row.label}: ${kb(row.actual)} / ${kb(row.budget)}`);
}

if (failed) {
  console.error('\ncheck-bundle-budget: budget exceeded. Keep page code behind a lazy() boundary or raise the budget deliberately.');
  process.exit(1);
}

console.log(`\nOK - ${chunks.length} chunks within budget`);
