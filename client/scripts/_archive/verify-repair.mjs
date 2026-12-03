/**
 * Verification: every class list in the repaired source must also exist in the
 * pre-change bundle (with the hex utilities mapped back to their token names).
 * A missing class list means the repair lost or mangled a class.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');
const DIST = join(CLIENT, 'dist', 'assets');

const ANCHORED = /class(?:Name)?\s*:\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;

const originalClasses = new Set();
for (const file of readdirSync(DIST)) {
  if (!file.endsWith('.js')) continue;
  const source = readFileSync(join(DIST, file), 'utf8');
  for (const [, , body] of source.matchAll(ANCHORED)) {
    for (const token of body.split(/\s+/)) if (token) originalClasses.add(token);
  }
  // The bundle is minified, so class strings also appear as plain literals.
  for (const [, , body] of source.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g)) {
    if (!body.includes(' ')) continue;
    for (const token of body.split(/\s+/)) if (token) originalClasses.add(token);
  }
}

const REVERSE = new Map([
  ['text-charcoal', 'text-[#0F172A]'],
  ['bg-charcoal', 'bg-[#0F172A]'],
  ['text-coral', 'text-[#FF5A36]'],
  ['bg-coral', 'bg-[#FF5A36]'],
  ['hover:bg-coral-hover', 'hover:bg-[#E04826]'],
  ['selection:bg-coral', 'selection:bg-[#FF5A36]'],
  ['shadow-coral', 'shadow-[#FF5A36]']
]);

const CLASS_ATTR = /(?:\bclassName|\bclass)\s*=\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;

const collectFiles = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'scripts') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else if (['.js', '.jsx'].includes(extname(entry))) out.push(full);
  }
  return out;
};

const missing = new Map();
let checked = 0;

for (const file of collectFiles(SRC)) {
  const source = readFileSync(file, 'utf8');
  for (const [, , value] of source.matchAll(CLASS_ATTR)) {
    if (!value.trim()) continue;
    for (const token of value.split(/\s+/)) {
      if (!token) continue;
      const original = REVERSE.get(token) || token;
      checked += 1;
      if (!originalClasses.has(original)) {
        if (!missing.has(token)) missing.set(token, []);
        missing.get(token).push(file.replace(SRC, ''));
      }
    }
  }
}

console.log(`class utilities checked: ${checked}`);
console.log(`utilities not present in the original bundle: ${missing.size}`);
for (const [token, files] of missing.entries()) {
  console.log(`  ${token}  (${files.length} file(s)) e.g. ${files[0]}`);
}
