import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(CLIENT, 'dist', 'assets');
const ARCHIVE = 'C:/Users/Dell/Downloads/EduSetu/_restore/EduSetu/EduSetu/client/src';

const ANCHORED = /class(?:Name)?\s*:\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;
const NON_CLASS_CHAR = /[^A-Za-z0-9_\-\[\]\.\/#%!:]+/;

const vocab = new Set();
const absorb = (source) => {
  for (const [, , body] of source.matchAll(ANCHORED)) {
    for (const t of body.split(/\s+/)) if (t && t.length <= 40) vocab.add(t);
  }
  for (const t of source.split(NON_CLASS_CHAR)) {
    if (!t || t.length > 40) continue;
    if (!/^[a-z]/.test(t)) continue;
    if (!t.includes('-')) continue;
    vocab.add(t);
  }
};
for (const f of readdirSync(DIST)) if (f.endsWith('.js')) absorb(readFileSync(join(DIST, f), 'utf8'));

const walk = (dir, out = []) => {
  for (const e of readdirSync(dir)) {
    const full = join(dir, e);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(js|jsx)$/.test(e)) out.push(full);
  }
  return out;
};
if (statSync(ARCHIVE, { throwIfNoEntry: false })?.isDirectory()) {
  for (const f of walk(ARCHIVE)) absorb(readFileSync(f, 'utf8'));
}

const probe = 'px-3py-1.5rounded-lgtransition-colorsflexitems-centerspace-x-1.5';
console.log('vocab size', vocab.size);
for (const t of ['px-3', 'py-1.5', 'py-1', 'rounded-lg', 'transition-colors', 'flex', 'items-center', 'space-x-1.5', 'space-x-1']) {
  console.log(t.padEnd(22), vocab.has(t));
}

// greedy longest match walk
let i = 0;
const parts = [];
while (i < probe.length) {
  let best = null;
  for (const t of vocab) {
    if (t.length <= (best?.length || 0)) continue;
    if (probe.startsWith(t, i)) best = t;
  }
  if (!best) { console.log('FAIL at', i, JSON.stringify(probe.slice(i, i + 24))); break; }
  parts.push(best);
  i += best.length;
}
console.log('parts:', parts.join(' | '));
