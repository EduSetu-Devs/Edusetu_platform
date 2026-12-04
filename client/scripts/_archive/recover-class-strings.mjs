/**
 * Recovery pass: restore whitespace inside class-list literals that were
 * stripped by the token migration.
 *
 * The pre-change production bundle (dist/assets/index-*.js) still contains the
 * original class strings verbatim, so the vocabulary of every Tailwind utility
 * used in this codebase can be recovered from it and used to re-segment the
 * mangled literals.
 *
 * The scanner below is template-aware: backtick literals are split into their
 * static text parts and their `${ ... }` expressions, and quoted class lists
 * inside an expression are repaired recursively.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');
const DIST = join(CLIENT, 'dist', 'assets');

/* ---------------------------------------------------------------- vocabulary */

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'scripts') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else if (['.js', '.jsx'].includes(extname(entry))) out.push(full);
  }
  return out;
}

/**
 * Class strings are recovered from the pre-change bundle. Two passes are used:
 *
 *  1. An anchored pass that only looks at literals assigned to a `class` or
 *     `className` prop, which is where every Tailwind utility in this project
 *     lives.
 *  2. A whole-file pass that splits on characters that cannot occur inside a
 *     class utility, which catches utilities that only ever appear inside
 *     template literals or spread props.
 */
const ANCHORED = /class(?:Name)?\s*:\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;
const NON_CLASS_CHAR = /[^A-Za-z0-9_\-\[\]\.\/#%!:]+/;
const DASHLESS_UTILITIES = new Set([
  'flex', 'grid', 'hidden', 'block', 'inline', 'inline-flex', 'inline-grid',
  'table', 'relative', 'absolute', 'fixed', 'sticky', 'static', 'container',
  'truncate', 'uppercase', 'lowercase', 'capitalize', 'italic', 'underline',
  'antialiased', 'invisible', 'visible', 'isolate', 'sr-only', 'resize',
  'overflow-auto', 'overflow-hidden', 'overflow-visible', 'pointer-events-none'
]);

function vocabFromBundle() {
  const vocab = new Set();

  const absorb = (source) => {
    for (const [, , body] of source.matchAll(ANCHORED)) {
      for (const token of body.split(/\s+/)) {
        if (token && token.length <= 40) vocab.add(token);
      }
    }
    for (const token of source.split(NON_CLASS_CHAR)) {
      if (!token || token.length > 40) continue;
      if (!/^[a-z]/.test(token)) continue;
      if (!token.includes('-') && !DASHLESS_UTILITIES.has(token)) continue;
      vocab.add(token);
    }
  };

  for (const file of readdirSync(DIST)) {
    if (!file.endsWith('.js')) continue;
    absorb(readFileSync(join(DIST, file), 'utf8'));
  }

  // Utilities that only appear in components which are not part of the bundle
  // (dead code such as StatusCard) are recovered from the project archive.
  const ARCHIVE = 'C:/Users/Dell/Downloads/EduSetu/_restore/EduSetu/EduSetu/client/src';
  if (statSync(ARCHIVE, { throwIfNoEntry: false })?.isDirectory()) {
    for (const file of collectFiles(ARCHIVE)) {
      absorb(readFileSync(file, 'utf8'));
    }
  }

  return vocab;
}

/** Tokens introduced by the migration that are not in the original bundle. */
const NEW_TOKENS = [
  'text-charcoal',
  'bg-charcoal',
  'text-coral',
  'bg-coral',
  'hover:bg-coral-hover',
  'selection:bg-coral',
  'shadow-coral'
];

const tokens = [...vocabFromBundle(), ...NEW_TOKENS]
  .filter((t) => t && !/\s/.test(t))
  .sort((a, b) => b.length - a.length);

/* ------------------------------------------------------------- segmentation */

const OPACITY = /^\/(?:\d{1,3}|\[[^\]]*\])/;

function segment(text) {
  const parts = [];
  let i = 0;
  while (i < text.length) {
    let matched = null;
    for (const token of tokens) {
      if (text.startsWith(token, i)) {
        matched = token;
        break;
      }
    }
    if (!matched) return null;
    let end = i + matched.length;
    const opacity = OPACITY.exec(text.slice(end));
    if (opacity) {
      matched += opacity[0];
      end += opacity[0].length;
    }
    parts.push(matched);
    i = end;
  }
  return parts;
}

/* ------------------------------------------------------------------- repair */

const failures = [];

function looksMangled(body) {
  if (/\s/.test(body)) return false;
  if (!NEW_TOKENS.some((t) => body.includes(t))) return false;
  return body.length >= 6;
}

function fixBody(body) {
  if (!looksMangled(body)) return body;
  const parts = segment(body);
  if (!parts) {
    failures.push(body);
    return body;
  }
  return parts.join(' ');
}

/* ----------------------------------------------------------- source scanner */

function findStringEnd(source, start) {
  const quote = source[start];
  let i = start + 1;
  while (i < source.length) {
    if (source[i] === '\\') { i += 2; continue; }
    if (source[i] === quote) return i;
    i += 1;
  }
  return -1;
}

function findTemplateEnd(source, start) {
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '\\') { i += 2; continue; }
    if (ch === '`') return i;
    if (ch === '$' && source[i + 1] === '{') {
      i = findExpressionEnd(source, i + 2);
      continue;
    }
    i += 1;
  }
  return -1;
}

function findExpressionEnd(source, start) {
  let depth = 1;
  let i = start;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '\\') { i += 2; continue; }
    if (ch === "'" || ch === '"') { i = findStringEnd(source, i) + 1; continue; }
    if (ch === '`') { i = findTemplateEnd(source, i) + 1; continue; }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

function repairSource(source) {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "'" || ch === '"') {
      const end = findStringEnd(source, i);
      if (end === -1) { out += source.slice(i); break; }
      const body = source.slice(i + 1, end);
      out += ch + fixBody(body) + ch;
      i = end + 1;
      continue;
    }
    if (ch === '`') {
      const end = findTemplateEnd(source, i);
      if (end === -1) { out += source.slice(i); break; }
      const body = source.slice(i + 1, end);
      out += '`' + repairTemplateBody(body) + '`';
      i = end + 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function repairTemplateBody(body) {
  let out = '';
  let i = 0;
  while (i < body.length) {
    const ch = body[i];
    if (ch === '\\') { out += body.slice(i, i + 2); i += 2; continue; }
    if (ch === '$' && body[i + 1] === '{') {
      const end = findExpressionEnd(body, i + 2);
      if (end === -1) { out += body.slice(i); break; }
      out += '${' + repairSource(body.slice(i + 2, end)) + '}';
      i = end + 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return fixBody(out);
}

let changedFiles = 0;
for (const file of collectFiles(SRC)) {
  const original = readFileSync(file, 'utf8');
  const next = repairSource(original);
  if (next === original) continue;
  writeFileSync(file, next, 'utf8');
  changedFiles += 1;
}

console.log(`${changedFiles} files repaired`);
console.log(`unsegmented literals: ${failures.length}`);
for (const f of failures.slice(0, 40)) console.log(`  ! ${f.slice(0, 160)}`);
