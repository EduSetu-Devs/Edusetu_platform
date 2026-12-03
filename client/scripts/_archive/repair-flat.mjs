/**
 * Flat repair pass for the lines whose markup was damaged by the migration.
 *
 * The damaged lines mix markup and prose in a way that defeats a JSX state
 * machine, so this pass works on the raw text instead:
 *
 *   1. A class-list attribute value that has lost its separators is
 *      re-segmented with the Tailwind vocabulary.
 *   2. A merged element name is split back into element + attribute
 *      (`<divclassName=` -> `<div className=`).
 *   3. An attribute that follows a closing brace gets its space back.
 *   4. User-visible copy is restored from the pre-change bundle.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');
const DIST = join(CLIENT, 'dist', 'assets');

/* ------------------------------------------------------------- vocabulary */

const ANCHORED = /class(?:Name)?\s*:\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;
const NON_CLASS_CHAR = /[^A-Za-z0-9_\-\[\]\.\/#%!:]+/;
const DASHLESS_UTILITIES = new Set([
  'flex', 'grid', 'hidden', 'block', 'inline', 'inline-flex', 'inline-grid',
  'table', 'relative', 'absolute', 'fixed', 'sticky', 'static', 'container',
  'truncate', 'uppercase', 'lowercase', 'capitalize', 'italic', 'underline',
  'antialiased', 'invisible', 'visible', 'isolate', 'sr-only', 'resize', 'shadow'
]);

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'scripts') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else if (['.js', '.jsx'].includes(extname(entry))) out.push(full);
  }
  return out;
}

function buildVocabulary() {
  const vocab = new Set();
  const absorb = (source) => {
    for (const [, , body] of source.matchAll(ANCHORED)) {
      for (const token of body.split(/\s+/)) if (token && token.length <= 40) vocab.add(token);
    }
    for (const token of source.split(NON_CLASS_CHAR)) {
      if (!token || token.length > 40) continue;
      if (!/^[a-z]/.test(token)) continue;
      if (!token.includes('-') && !DASHLESS_UTILITIES.has(token)) continue;
      vocab.add(token);
    }
  };
  for (const file of readdirSync(DIST)) {
    if (file.endsWith('.js')) absorb(readFileSync(join(DIST, file), 'utf8'));
  }
  const ARCHIVE = 'C:/Users/Dell/Downloads/EduSetu/_restore/EduSetu/EduSetu/client/src';
  if (statSync(ARCHIVE, { throwIfNoEntry: false })?.isDirectory()) {
    for (const file of collectFiles(ARCHIVE)) absorb(readFileSync(file, 'utf8'));
  }
  for (const t of [
    'text-charcoal', 'bg-charcoal', 'text-coral', 'bg-coral',
    'hover:bg-coral-hover', 'selection:bg-coral', 'shadow-coral'
  ]) vocab.add(t);

  // Variant-prefixed forms of the hex utilities, e.g. `hover:text-[#0F172A]`.
  const hexUtilities = [...vocab].filter((token) => /\[#[0-9A-Fa-f]{3,8}\]/.test(token));
  for (const token of hexUtilities) {
    for (const variant of ['hover:', 'focus:', 'focus-visible:', 'group-hover:', 'active:', 'disabled:']) {
      vocab.add(variant + token);
    }
  }

  return [...vocab];
}

const RAW_TOKENS = buildVocabulary();
const OPACITY = /^\/(?:\d{1,3}|\[[^\]]*\])/;

/**
 * Tokens are indexed by their first three characters so the segmenter only
 * considers the handful of candidates that can actually match at a position.
 */
const TOKEN_INDEX = new Map();
const indexTokens = (tokens) => {
  TOKEN_INDEX.clear();
  for (const token of tokens) {
    const key = token.slice(0, 3);
    if (!TOKEN_INDEX.has(key)) TOKEN_INDEX.set(key, []);
    TOKEN_INDEX.get(key).push(token);
  }
  for (const list of TOKEN_INDEX.values()) list.sort((a, b) => b.length - a.length);
};

indexTokens(RAW_TOKENS);
const TOKENS = pruneMerged(RAW_TOKENS);
indexTokens(TOKENS);

function segment(text) {
  const parts = [];
  let i = 0;
  while (i < text.length) {
    const candidates = TOKEN_INDEX.get(text.slice(i, i + 3));
    let matched = null;
    if (candidates) {
      for (const token of candidates) {
        if (text.startsWith(token, i)) { matched = token; break; }
      }
    }
    if (!matched) return null;
    let end = i + matched.length;
    const opacity = OPACITY.exec(text.slice(end));
    if (opacity) { matched += opacity[0]; end += opacity[0].length; }
    parts.push(matched);
    i = end;
  }
  return parts;
}

/**
 * Remove utilities that are really two or more utilities concatenated, for
 * example `w-4h-4text-charcoalshrink-0` which is `w-4 h-4 text-charcoal
 * shrink-0` with the separators lost. Such a token would otherwise be matched
 * as a single utility and never split.
 */
function pruneMerged(tokens) {
  const set = new Set(tokens);
  let changed = true;

  while (changed) {
    changed = false;
    for (const token of [...set]) {
      if (token.length < 5) continue;
      const parts = segmentExcluding(token, token);
      if (!parts || parts.length < 2) continue;
      set.delete(token);
      changed = true;
      break;
    }
  }

  return [...set].sort((a, b) => b.length - a.length);
}

/** Segment a string using the vocabulary, ignoring one token. */
function segmentExcluding(text, exclude) {
  const parts = [];
  let i = 0;
  while (i < text.length) {
    const candidates = TOKEN_INDEX.get(text.slice(i, i + 3));
    let matched = null;
    if (candidates) {
      for (const token of candidates) {
        if (token === exclude) continue;
        if (text.startsWith(token, i)) { matched = token; break; }
      }
    }
    if (!matched) return null;
    let end = i + matched.length;
    const opacity = OPACITY.exec(text.slice(end));
    if (opacity) { matched += opacity[0]; end += opacity[0].length; }
    parts.push(matched);
    i = end;
  }
  return parts;
}

/* ------------------------------------------------------- bundle text index */

const PROSE_RUN = /[A-Za-z][A-Za-z0-9 ,.'()\-:;!?&/]{12,240}/g;
const bundleEntries = [];
const bundleIndex = new Map();

for (const file of readdirSync(DIST)) {
  if (!file.endsWith('.js')) continue;
  const source = readFileSync(join(DIST, file), 'utf8');
  for (const run of source.matchAll(PROSE_RUN)) {
    const body = run[0];
    if (!/\s/.test(body)) continue;
    const map = new Int32Array(body.length + 1);
    let stripped = '';
    let k = 0;
    for (let i = 0; i < body.length; i += 1) {
      if (/\s/.test(body[i])) continue;
      map[k] = i;
      stripped += body[i];
      k += 1;
    }
    map[k] = body.length;
    const entry = { body, stripped, map };
    bundleEntries.push(entry);
    const key = stripped.slice(0, 12);
    if (!bundleIndex.has(key)) bundleIndex.set(key, []);
    bundleIndex.get(key).push(entry);
  }
}

const restoreCache = new Map();

function restoreFromBundle(fragment) {
  if (restoreCache.has(fragment)) return restoreCache.get(fragment);
  const needle = fragment.replace(/\s+/g, '');
  let result = null;
  if (needle.length >= 10 && needle.length <= 200 && !/[<>`]/.test(needle)) {
    const key = needle.slice(0, 12);
    for (const entry of bundleIndex.get(key) || []) {
      const at = entry.stripped.indexOf(needle);
      if (at === -1) continue;
      const text = entry.body.slice(entry.map[at], entry.map[at + needle.length]);
      if (/[<>`]/.test(text)) continue;
      result = text;
      break;
    }
  }
  restoreCache.set(fragment, result);
  return result;
}

/* ----------------------------------------------------------- element names */

const INTRINSIC = [
  'textarea', 'option', 'select', 'button', 'section', 'figure', 'figcaption',
  'blockquote', 'template', 'picture', 'details', 'summary', 'dialog', 'canvas',
  'iframe', 'video', 'audio', 'header', 'footer', 'aside', 'article', 'nav',
  'main', 'label', 'input', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'th',
  'td', 'ol', 'ul', 'li', 'dl', 'dt', 'dd', 'form', 'span', 'div', 'h1', 'h2',
  'h3', 'h4', 'h5', 'h6', 'img', 'svg', 'path', 'p', 'a', 'b', 'i', 'em',
  'strong', 'small', 'code', 'pre', 'br', 'hr', 'meta', 'link', 'area', 'map',
  'data', 'del', 'ins', 'q', 's', 'var', 'sub', 'sup', 'abbr', 'cite', 'mark'
].sort((a, b) => b.length - a.length);

function splitElementName(merged) {
  if (/^[A-Z]/.test(merged)) {
    // Longest PascalCase prefix wins: `BookOpenclassName` -> `BookOpen`.
    const match = /^([A-Z][A-Za-z0-9]*)(?=[a-z])/.exec(merged);
    if (match && match[1].length < merged.length) {
      return { element: match[1], rest: merged.slice(match[1].length) };
    }
    return null;
  }
  for (const tag of INTRINSIC) {
    if (merged.startsWith(tag) && merged.length > tag.length && /^[a-z]/.test(merged[tag.length])) {
      return { element: tag, rest: merged.slice(tag.length) };
    }
  }
  return null;
}

/* --------------------------------------------------------------- repair */

const CLASS_ATTR = /(\b(?:className|class)\s*=\s*)(["'`])((?:\\.|(?!\2)[^\\])*)\2/g;
const MERGED_ATTR = /(\})([a-z][A-Za-z0-9-]*)(=)/g;

const TOKEN_SET = new Set(TOKENS);

/**
 * Re-segment class-list attribute values.
 *
 * A template literal value is processed one static chunk at a time, because
 * the `${ ... }` parts are expressions and not class utilities.
 */
function repairClasses(text) {
  // First handle the quoted values that are not template literals.
  let out = text.replace(CLASS_ATTR, (match, prefix, quote, value) => {
    if (quote === '`' || !value.trim()) return match;
    const repaired = splitMergedTokens(value);
    if (repaired === value) return match;
    return prefix + quote + repaired + quote;
  });

  // Template literals: the static chunks are class lists, and the `${ ... }`
  // branches usually hold more class lists in their own quoted strings.
  out = out.replace(CLASS_ATTR, (match, prefix, quote, value) => {
    if (quote !== '`') return match;
    const repaired = value.replace(/\$\{[^}]*\}/g, (expression) =>
      expression.replace(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, (inner, q, body) => {
        const fixed = splitMergedTokens(body);
        return fixed === body ? inner : q + fixed + q;
      })
    ).replace(/[^${}]+/g, (chunk) => splitMergedTokens(chunk));
    return prefix + quote + repaired + quote;
  });

  return out;
}

/** Split any token in a class list that is really two concatenated utilities. */
function splitMergedTokens(value) {
  const tokens = value.split(/\s+/).filter(Boolean);
  let changed = false;
  const fixed = [];

  for (const token of tokens) {
    if (process.env.DEBUG_SPLIT && token.length > 12 && !token.includes('-')) {
      console.log('DEBUG token:', token);
    }
    if (TOKEN_SET.has(token)) { fixed.push(token); continue; }
    const parts = segment(token);
    if (process.env.DEBUG_SPLIT && token.includes('px-3py')) {
      console.log('DEBUG split attempt:', token, '->', JSON.stringify(parts));
    }
    if (parts && parts.length > 1) { fixed.push(...parts); changed = true; }
    else fixed.push(token);
  }

  if (!changed) return value;
  // Preserve the original leading and trailing whitespace.
  const leading = value.match(/^\s*/)[0];
  const trailing = value.match(/\s*$/)[0];
  return leading + fixed.join(' ') + trailing;
}

/** Split merged element names and restore the space before an attribute. */
function repairMarkup(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const lt = text.indexOf('<', i);
    if (lt === -1) { out += text.slice(i); break; }
    out += text.slice(i, lt);

    let j = lt + 1;
    if (text[j] === '/') j += 1;
    const nameStart = j;
    while (j < text.length && /[A-Za-z0-9]/.test(text[j])) j += 1;
    const name = text.slice(nameStart, j);

    const rest = text.slice(j);
    const attribute = /^([a-z][A-Za-z0-9-]*)\s*=/.exec(rest);

    if (attribute) {
      const split = splitElementName(name);
      if (split && split.rest === attribute[1]) {
        out += `<${split.element} ${split.rest}`;
        i = j;
        continue;
      }
    } else if (text[j] === '=') {
      // The element name and its first attribute were merged:
      // `<buttononClick={` -> `<button onClick={`.
      const split = splitElementName(name);
      if (split) {
        out += `<${split.element} ${split.rest}`;
        i = j;
        continue;
      }
    }

    out += '<';
    i = lt + 1;
  }

  return out.replace(MERGED_ATTR, '$1 $2$3');
}

/** Restore user-visible copy inside a damaged line. */
function repairProse(text) {
  return text.replace(/([>}])([^<>{}"']{12,}?)(?=<)/g, (match, lead, inner) => {
    const trimmed = inner.trim();
    if (!trimmed || /\s/.test(trimmed)) return match;
    if (trimmed.length < 10) return match;
    if (!/[a-z]{3}/i.test(trimmed)) return match;
    const restored = restoreFromBundle(trimmed);
    if (!restored) return match;
    return lead + inner.replace(trimmed, restored);
  });
}

let touched = 0;

for (const file of collectFiles(SRC)) {
  const original = readFileSync(file, 'utf8');
  let next = original;
  next = repairProse(next);
  next = repairMarkup(next);
  next = repairClasses(next);
  if (next === original) continue;
  writeFileSync(file, next, 'utf8');
  touched += 1;
  console.log(`repaired ${file.replace(SRC, '')}`);
}

console.log(`\n${touched} files repaired`);
