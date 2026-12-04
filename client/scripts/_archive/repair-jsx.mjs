/**
 * JSX-aware repair pass.
 *
 * Restores whitespace in files whose JSX was damaged when a stray apostrophe in
 * user-visible copy made the migration's string scanner span across markup.
 * The source is walked as a JSX state machine (code / tag / text), because in
 * JSX text an apostrophe is an ordinary character, not a string delimiter.
 *
 * Repairs applied:
 *   1. Attribute values that are class lists are re-segmented with the
 *      Tailwind vocabulary recovered from the pre-change bundle.
 *   2. A merged element name is split back into element + attribute
 *      (`<divclassName=` -> `<div className=`, `<BookOpenclassName=` ->
 *      `<BookOpen className=`), and the separating space is restored.
 *   3. User-visible JSX text is restored verbatim from the pre-change bundle,
 *      which still holds the original copy.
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
  return [...vocab].sort((a, b) => b.length - a.length);
}

const TOKENS = buildVocabulary();
const OPACITY = /^\/(?:\d{1,3}|\[[^\]]*\])/;

/**
 * Tokens are indexed by their first three characters so the segmenter only
 * considers the handful of candidates that can actually match at a position.
 */
const TOKEN_INDEX = new Map();
for (const token of TOKENS) {
  const key = token.slice(0, 3);
  if (!TOKEN_INDEX.has(key)) TOKEN_INDEX.set(key, []);
  TOKEN_INDEX.get(key).push(token);
}
for (const list of TOKEN_INDEX.values()) {
  list.sort((a, b) => b.length - a.length);
}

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

/* ------------------------------------------------------- bundle text index */

/**
 * The pre-change bundle still contains the original user-visible copy. Rather
 * than scanning the whole bundle for every fragment, prose runs are extracted
 * once and indexed by the leading characters of their whitespace-stripped
 * form, which makes lookups a short candidate scan.
 */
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
const stats = { textCalls: 0, textMs: 0, bundleCalls: 0, bundleMs: 0, segmentCalls: 0, segmentMs: 0, longRuns: 0 };

/**
 * Locate `fragment` in the pre-change bundle and return the original spacing.
 */
function restoreFromBundle(fragment) {
  if (restoreCache.has(fragment)) return restoreCache.get(fragment);

  const t0 = Date.now();
  stats.bundleCalls += 1;

  const needle = fragment.replace(/\s+/g, '');
  let result = null;

  if (needle.length >= 10 && needle.length <= 200 && !/[<>`]/.test(needle)) {
    const key = needle.slice(0, 12);
    const candidates = bundleIndex.get(key) || [];
    for (const entry of candidates) {
      const at = entry.stripped.indexOf(needle);
      if (at === -1) continue;
      const start = entry.map[at];
      const end = entry.map[at + needle.length];
      const text = entry.body.slice(start, end);
      if (/[<>`]/.test(text)) continue;
      result = text;
      break;
    }
  }

  stats.bundleMs += Date.now() - t0;
  restoreCache.set(fragment, result);
  return result;
}

/* ------------------------------------------------------------- jsx scanner */

const CODE = 0;
const TAG = 1;
const TEXT = 2;

/** Intrinsic HTML elements, used to split a merged element name. */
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

/**
 * Split a merged element name such as `divclassName` or `BookOpenclassName`
 * into the element and the first attribute. Returns null when no split is
 * possible.
 */
function splitElementName(merged) {
  // PascalCase component: the element name ends where the attribute starts.
  if (/^[A-Z]/.test(merged)) {
    const match = /^([A-Z][A-Za-z0-9]*)(?=[a-z][A-Za-z-]*[=:])/.exec(merged);
    if (match) return { element: match[1], rest: merged.slice(match[1].length) };
    return null;
  }
  // Intrinsic element: the longest known tag prefix wins.
  for (const tag of INTRINSIC) {
    if (merged.startsWith(tag) && merged.length > tag.length && /^[a-z]/.test(merged[tag.length])) {
      return { element: tag, rest: merged.slice(tag.length) };
    }
  }
  return null;
}

function repairSource(source, depth = 0) {
  // Guards against pathological recursion on unbalanced markup.
  if (depth > 6) return source;

  let out = '';
  let i = 0;
  let mode = CODE;
  let textStart = -1;

  const flushText = (end) => {
    if (textStart === -1) return;
    out += repairText(source.slice(textStart, end));
    textStart = -1;
  };

  while (i < source.length) {
    const ch = source[i];

    if (mode === TEXT) {
      if (ch === '<') {
        flushText(i);
        const end = findTagEnd(source, i);
        if (end === -1) { out += source.slice(i); i = source.length; break; }
        out += repairTag(source.slice(i, end + 1));
        i = end + 1;
        mode = TAG;
        continue;
      }
      if (ch === '{') {
        flushText(i);
        const end = findExpressionEnd(source, i + 1);
        if (end === -1 || end >= source.length - 1) {
          out += source.slice(i);
          i = source.length;
          break;
        }
        out += '{' + repairSource(source.slice(i + 1, end), depth + 1) + '}';
        i = end + 1;
        mode = TEXT;
        continue;
      }
      if (textStart === -1) textStart = i;
      i += 1;
      continue;
    }

    if (mode === TAG) {
      if (ch === '"' || ch === "'" || ch === '`') {
        const end = findStringEnd(source, i);
        if (end === -1) { out += source.slice(i); i = source.length; break; }
        out += ch + repairLiteralValue(source.slice(i + 1, end)) + ch;
        i = end + 1;
        continue;
      }
      if (ch === '{') {
        const end = findExpressionEnd(source, i + 1);
        if (end === -1 || end >= source.length - 1) {
          out += source.slice(i);
          i = source.length;
          break;
        }
        out += '{' + repairSource(source.slice(i + 1, end), depth + 1) + '}';
        i = end + 1;
        continue;
      }
      out += ch;
      i += 1;
      if (ch === '>') mode = TEXT;
      continue;
    }

    // CODE
    if (ch === '<' && /[A-Za-z/>]/.test(source[i + 1] || '')) {
      const end = findTagEnd(source, i);
      if (end === -1) { out += source.slice(i); i = source.length; break; }
      out += repairTag(source.slice(i, end + 1));
      i = end + 1;
      mode = TAG;
      continue;
    }
    if (ch === '{') {
      const end = findExpressionEnd(source, i + 1);
      if (end === -1 || end >= source.length - 1) {
        out += source.slice(i);
        i = source.length;
        break;
      }
      out += '{' + repairSource(source.slice(i + 1, end), depth + 1) + '}';
      i = end + 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const end = findStringEnd(source, i);
      if (end === -1) { out += source.slice(i); i = source.length; break; }
      out += ch + repairLiteralValue(source.slice(i + 1, end)) + ch;
      i = end + 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  flushText(source.length);
  return out;
}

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

function findTagEnd(source, start) {
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = findStringEnd(source, i);
      if (end === -1) return -1;
      i = end + 1;
      continue;
    }
    if (ch === '{') {
      const end = findExpressionEnd(source, i + 1);
      if (end === -1) return -1;
      i = end + 1;
      continue;
    }
    if (ch === '>') return i;
    i += 1;
  }
  return -1;
}

/**
 * Find the `}` that closes a JSX expression container.
 *
 * Quotes are deliberately ignored here: an expression may contain JSX whose
 * text includes an apostrophe ("your child's report"), and treating that
 * apostrophe as a string delimiter makes the brace count run away.
 */
function findExpressionEnd(source, start) {
  let depth = 1;
  let i = start;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '\\') { i += 2; continue; }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

/**
 * Split a merged element name and restore the space before the attribute.
 *
 * Implemented as a linear scan rather than a regex: a backtracking lookahead
 * over a long tag body is quadratic, and the damaged files contain very long
 * tags.
 */
function repairTag(tag) {
  if (tag.length > 20000) {
    if (process.env.DEBUG_TAGS) {
      console.log('!! oversized tag', tag.length, JSON.stringify(tag.slice(0, 200)));
    }
    return tag;
  }

  let out = '';
  let i = 0;

  while (i < tag.length) {
    const lt = tag.indexOf('<', i);
    if (lt === -1) { out += tag.slice(i); break; }
    out += tag.slice(i, lt);

    let j = lt + 1;
    if (tag[j] === '/') j += 1;

    const nameStart = j;
    while (j < tag.length && /[A-Za-z0-9]/.test(tag[j])) j += 1;
    const name = tag.slice(nameStart, j);

    const rest = tag.slice(j);
    const attribute = /^([a-z][A-Za-z0-9-]*)\s*=/.exec(rest);

    if (attribute) {
      const split = splitElementName(name);
      if (split && split.rest === attribute[1]) {
        out += `<${split.element} ${split.rest}`;
        i = j;
        continue;
      }
    }

    out += '<';
    i = lt + 1;
  }

  // Space between an expression value and the next attribute.
  return out.replace(/(\})([a-z][A-Za-z0-9-]*)(\s*=)/g, '$1 $2$3');
}

/** Re-segment a class-list attribute value. */
function repairLiteralValue(body) {
  if (SKIP_LITERAL) return body;
  if (/\s/.test(body)) return body;
  if (!/\[#|text-charcoal|bg-charcoal|text-coral|bg-coral/.test(body)) return body;
  const parts = segment(body);
  return parts ? parts.join(' ') : body;
}

const SKIP_TEXT = process.env.SKIP_TEXT === '1';
const SKIP_LITERAL = process.env.SKIP_LITERAL === '1';

/** Restore user-visible copy from the pre-change bundle. */
function repairText(text) {
  if (SKIP_TEXT) return text;
  stats.textCalls += 1;
  const t0 = Date.now();
  const leading = text.match(/^\s*/)[0];
  const trailing = text.match(/\s*$/)[0];
  const core = text.trim();
  if (!core) { stats.textMs += Date.now() - t0; return text; }

  const words = core.split(/\s+/);

  // Only the first few words of a run can plausibly start a joined phrase.
  for (let start = 0; start < Math.min(words.length, 4); start += 1) {
    const candidate = words.slice(start).join('');
    if (candidate.length < 10) break;
    if (!/[a-z]{3}/i.test(candidate)) continue;

    const restored = restoreFromBundle(candidate);
    if (!restored) continue;
    if (!/\s/.test(restored) && candidate.length < 16) continue;

    const head = words.slice(0, start).join(' ');
    stats.textMs += Date.now() - t0;
    return leading + (head ? head + ' ' : '') + restored + trailing;
  }

  stats.textMs += Date.now() - t0;
  return text;
}

/* ------------------------------------------------------------------- run */

const TARGETS = process.argv.slice(2);
let total = 0;

for (const file of collectFiles(SRC)) {
  if (TARGETS.length && !TARGETS.some((t) => file.endsWith(t))) continue;
  const started = Date.now();
  const original = readFileSync(file, 'utf8');
  const next = repairSource(original);
  if (next === original) continue;
  writeFileSync(file, next, 'utf8');
  total += 1;
  console.log(`repaired ${file.replace(SRC, '')} (${Date.now() - started}ms)`);
}

console.log(`\n${total} files repaired`);
console.log('stats', JSON.stringify(stats));
