/**
 * Recovery index: map whitespace-stripped text back to its original spacing
 * using the pre-change production bundle as the source of truth.
 *
 * For every string literal in the bundle we store the literal content and an
 * index map from the whitespace-stripped position back to the original
 * position, so any stripped fragment can be located and restored exactly.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist/assets';

/** Literals that are class lists or user-visible copy. */
const ANCHORED = /class(?:Name)?\s*:\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;
/** Any quoted literal — used to catch JSX text copied into props. */
const ANY_LITERAL = /(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;

function buildIndex() {
  const entries = [];

  for (const file of readdirSync(DIST)) {
    if (!file.endsWith('.js')) continue;
    const source = readFileSync(join(DIST, file), 'utf8');

    const seen = new Set();
    const push = (body) => {
      if (!body || body.length > 600) return;
      if (seen.has(body)) return;
      seen.add(body);

      // Map stripped position -> original position.
      const map = new Int32Array(body.length + 1);
      let stripped = '';
      let k = 0;
      for (let i = 0; i < body.length; i += 1) {
        map[k] = i;
        if (!/\s/.test(body[i])) stripped += body[i];
        k += 1;
      }
      map[k] = body.length;

      entries.push({ body, stripped, map });
    };

    for (const [, , body] of source.matchAll(ANCHORED)) push(body);
    for (const [, , body] of source.matchAll(ANY_LITERAL)) push(body);
  }

  return entries;
}

/**
 * Find the original spacing for a whitespace-stripped fragment.
 * Returns the restored text, or null when the fragment cannot be located.
 */
export function restore(entries, fragment) {
  const needle = fragment.replace(/\s+/g, '');
  if (needle.length < 4) return null;

  let best = null;
  for (const entry of entries) {
    const at = entry.stripped.indexOf(needle);
    if (at === -1) continue;
    if (best && best.stripped.length > entry.stripped.length) continue;
    const start = entry.map[at];
    const end = entry.map[at + needle.length];
    best = { text: entry.body.slice(start, end), exact: entry.body === entry.stripped ? 'exact' : 'span' };
  }
  return best ? best.text : null;
}

export function buildIndexFrom(dir) {
  const saved = DIST;
  const entries = buildIndex();
  return { entries, saved };
}
