#!/usr/bin/env node
/**
 * Client source health check.
 *
 * The design-token codemod that ran on this repo damaged more than it fixed:
 * it stripped whitespace out of class lists *and* JSX prose, deleted motion
 * utilities such as `animate-spin`, stripped emoji, and rewrote copy.
 * Nothing caught it, because the test suite only renders a handful of pages.
 *
 * This script is the missing gate. It fails the build on the damage shapes
 * that the codemod produced:
 *
 *   1. a class attribute whose name was split (`classNam e=`) or fused to the
 *      tag/previous attribute (`<divclassName=`, `"className=`)
 *   2. two Tailwind utilities fused into one token (`p-4rounded-2xl`)
 *   3. mojibake produced by reading UTF-8 as cp1252 (`â€¦`, `ðŸš€`)
 *   4. a UTF-8 BOM at the start of a source file
 *   5. JSX prose that lost its spaces (`children'steachersregarding…`)
 *
 * Usage:
 *   node scripts/check-client-health.mjs            # scan the working tree
 *   node scripts/check-client-health.mjs --ref main # scan a git revision
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');
const SKIP_DIRS = new Set(['node_modules', 'dist', '_backup_src', '.vite']);
const EXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.css']);

const refIndex = process.argv.indexOf('--ref');
const REF = refIndex === -1 ? null : process.argv[refIndex + 1];

function listFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) listFiles(full, out);
    else if (EXT.has(entry.slice(entry.lastIndexOf('.')))) out.push(full);
  }
  return out;
}

function readSource(full) {
  const rel = relative(CLIENT, full).split(sep).join('/');
  if (REF) {
    try {
      return execFileSync('git', ['show', `${REF}:client/${rel}`], {
        cwd: CLIENT,
        encoding: 'utf8',
        maxBuffer: 1 << 28,
        stdio: ['ignore', 'pipe', 'ignore']
      });
    } catch {
      return null; // file does not exist at that revision
    }
  }
  return readFileSync(full, 'utf8');
}

/**
 * A lost separator inside a class list produces tokens like
 *   `p-4rounded-2xl`, `rounded-3xlborder`, `bordertext-xs`, `px-4py-2`,
 *   `text-xssm:text-smflexitems-center`
 * Rather than guessing with substrings (which mis-fires on `shadow-lg`),
 * match the three shapes the codemod actually produced:
 *   a. a numeric value running straight into the next utility
 *   b. a value-less utility glued to the next utility
 *   c. a responsive/state variant glued to the preceding token
 */
const VALUELESS = 'border|flex|grid|block|inline|hidden|relative|absolute|fixed|sticky|truncate|underline|italic|uppercase|lowercase|capitalize';
const NEXT_UTIL = 'bg|text|border|p[xytrbl]?|m[xytrbl]?|w|h|gap|rounded|flex|grid|items|justify|font|leading|tracking|shadow|ring|overflow|z|opacity|transition|animate|space|max|min|top|bottom|left|right';

const FUSED_RULES = [
  { re: /[0-9][a-z]{2,}-/i, detail: 'number runs into the next utility' },
  { re: new RegExp(`^(?:${VALUELESS})(?:${NEXT_UTIL})-`, 'i'), detail: 'two utilities with no separator' },
  { re: new RegExp(`[a-z0-9\\]]((?:sm|md|lg|xl|2xl|hover|focus|focus-visible|active|disabled|group-hover):)`, 'i'), detail: 'variant glued to the previous utility' }
];

const CLASS_LITERAL = /(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;
const LOOKS_LIKE_CLASSES = /(?:^|\s)-?[a-z][a-z0-9:/[\].%-]*(?:-|:)[a-z0-9[]/;

function fusedUtility(token) {
  // Arbitrary values and opacity modifiers legitimately contain digits/slashes.
  if (token.includes('[') || token.includes('/')) return null;
  for (const { re, detail } of FUSED_RULES) {
    if (re.test(token)) return detail;
  }
  return null;
}

function scan(full) {
  const source = readSource(full);
  if (source === null) return [];
  const problems = [];
  const add = (line, rule, detail) => problems.push({ line, rule, detail });

  if (!REF && source.charCodeAt(0) === 0xfeff) add(1, 'bom', 'file starts with a UTF-8 BOM');

  const lines = source.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNo = i + 1;

    if (/classNam\s+e\s*=/.test(line)) add(lineNo, 'split-attr', 'class attribute name split');
    if (/<[A-Za-z][\w.]*className\s*=/.test(line)) add(lineNo, 'fused-tag', 'className glued to tag name');
    if (/["'`]className\s*=/.test(line)) add(lineNo, 'fused-attr', 'className glued to previous attribute');
    if (/["'`](?:onClick|onChange|href|src|type|value|id|key|role|disabled|placeholder|aria-[\w-]+)=/.test(line)) {
      add(lineNo, 'fused-attr', 'attribute glued to previous literal');
    }
    if (/â€|â‚|â†|Ã[\u0080-\u00bf]|ðŸ|âš/.test(line)) add(lineNo, 'mojibake', 'UTF-8 decoded as cp1252');
  }

  // Fused utilities, only inside literals that look like class lists.
  let m;
  CLASS_LITERAL.lastIndex = 0;
  while ((m = CLASS_LITERAL.exec(source))) {
    const body = m[2];
    if (!LOOKS_LIKE_CLASSES.test(body)) continue;
    for (const token of body.split(/\s+/)) {
      if (!token || token.includes('${')) continue;
      const reason = fusedUtility(token);
      if (!reason) continue;
      const lineNo = source.slice(0, m.index).split('\n').length;
      add(lineNo, 'fused-utility', `\`${token}\` (${reason})`);
    }
  }

  // JSX prose that lost its spaces.
  const joiner = /<\/?([a-zA-Z][\w.]*)?[^>]*>|<>|<\/>/g;
  let match;
  let lastEnd = 0;
  while ((match = joiner.exec(source))) {
    const text = source.slice(lastEnd, match.index);
    lastEnd = joiner.lastIndex;
    if (!text.trim()) continue;
    if (text.includes('{') || text.includes('}') || text.includes('=')) continue;
    const lineNo = source.slice(0, match.index).split('\n').length;
    if (/'s[A-Za-z]/.test(text)) add(lineNo, 'fused-prose', 'apostrophe lost its space');
    if (/[a-z]{16,}/.test(text)) add(lineNo, 'fused-prose', 'long unbroken lowercase run');
  }

  return problems;
}

const files = listFiles(SRC);
const report = [];
for (const file of files) {
  for (const p of scan(file)) report.push({ file: relative(CLIENT, file).split(sep).join('/'), ...p });
}

const byRule = {};
for (const p of report) (byRule[p.rule] ??= []).push(p);

const label = REF ? `ref ${REF}` : 'working tree';
console.log(`check-client-health: scanned ${files.length} files in ${label}`);

if (report.length === 0) {
  console.log('OK - no codemod damage detected');
  process.exit(0);
}

for (const [rule, items] of Object.entries(byRule)) {
  console.log(`\n${rule} (${items.length})`);
  for (const p of items.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
    console.log(`  ${p.file}:${p.line}  ${p.detail}`);
  }
}
console.log(`\nFAIL - ${report.length} problem(s) across ${new Set(report.map((p) => p.file)).size} file(s)`);
process.exit(1);
