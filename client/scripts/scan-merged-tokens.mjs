/**
 * Scans every class list in the source for tokens that look like two
 * utilities that were concatenated (a digit or letter run followed by a new
 * utility prefix), which is the signature of the whitespace damage.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');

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

const suspects = new Map();

for (const file of collectFiles(SRC)) {
  const source = readFileSync(file, 'utf8');
  for (const [, , value] of source.matchAll(CLASS_ATTR)) {
    for (const token of value.split(/\s+/)) {
      if (!token || token.length < 6) continue;
      // A digit run immediately followed by a letter, or a size utility
      // followed by another utility prefix.
      if (/\d[a-z]/.test(token) || /^(?:w|h|p|m|px|py|mx|my|pt|pb|gap|text|space|border|rounded)-\d[\w.]*(?:-[a-z]+)?[a-z]{2,}\d/.test(token)) {
        if (!suspects.has(token)) suspects.set(token, new Set());
        suspects.get(token).add(file.replace(SRC, ''));
      }
    }
  }
}

console.log(`suspect tokens: ${suspects.size}`);
for (const [token, files] of suspects.entries()) {
  console.log(`  ${token}  -> ${[...files].join(', ')}`);
}
