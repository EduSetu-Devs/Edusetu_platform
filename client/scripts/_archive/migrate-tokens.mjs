/**
 * Design-token migration.
 *
 * Replaces hardcoded hex colour utilities with the semantic tokens declared in
 * src/index.css so the theme layer is the single source of truth again.
 *
 *   text-[#0F172A]         -> text-charcoal
 *   hover:text-[#0F172A]   -> hover:text-charcoal
 *   bg-[#FF5A36]           -> bg-coral
 *   hover:bg-[#E04826]     -> hover:bg-coral-hover
 *   shadow-[#FF5A36]/20    -> shadow-coral/20
 *   bg-[#fff1ec]           -> bg-coral-soft
 *   text-[#3239AE]         -> text-register
 *
 * The rewrite runs on whitespace-delimited class tokens inside string
 * literals only, so a hex in non-class code (for example a PDF colour string)
 * is never touched.
 *
 * A second pass repairs the readability defect that the hardcoded ink caused:
 * a class list that paints a solid dark surface must not also carry a
 * near-black text colour, because the two are the same value and the text
 * becomes invisible.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const CLIENT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(CLIENT, 'src');

/** Hex value -> token suffix, per CSS property. */
const COLOR_MAP = {
  '#0F172A': { text: 'charcoal', bg: 'charcoal', border: 'charcoal' },
  '#FF5A36': { text: 'coral', bg: 'coral' },
  '#E04826': { bg: 'coral-hover' },
  '#fff1ec': { bg: 'coral-soft' },
  '#c93a18': { text: 'vermilion-700' },
  '#3239AE': { text: 'register' },
  '#eef0fe': { bg: 'register-soft' }
};

const TOKEN_PATTERN = /^((?:[a-z-]+:)*)(text|bg|border|shadow|from|to|via|ring|fill|stroke|outline|decoration|accent|caret|divide|placeholder)-\[(#[0-9A-Fa-f]{3,8})\]((\/\d+)?)$/;

function mapToken(token) {
  const match = TOKEN_PATTERN.exec(token);
  if (!match) return token;
  const [, variants, property, hex, opacity] = match;
  const mapping = COLOR_MAP[hex];
  if (!mapping) return token;
  const suffix = mapping[property];
  if (!suffix) return token;
  return `${variants}${property}-${suffix}${opacity}`;
}

/** Tokens that paint a solid dark surface (an opacity modifier means translucent). */
const DARK_SURFACE = /^(?:bg-charcoal|bg-slate-900|bg-slate-950)$/;

/** Light tinted surfaces that should carry a semantic, not generic, text colour. */
const TINTED_SURFACE = {
  'bg-emerald-50': 'text-emerald-800',
  'bg-emerald-100': 'text-emerald-800',
  'bg-rose-50': 'text-rose-800',
  'bg-rose-100': 'text-rose-800',
  'bg-amber-50': 'text-amber-800',
  'bg-amber-100': 'text-amber-800',
  'bg-blue-50': 'text-blue-800',
  'bg-blue-100': 'text-blue-800',
  'bg-teal-50': 'text-teal-800',
  'bg-indigo-50': 'text-indigo-800',
  'bg-indigo-100': 'text-indigo-800',
  'bg-purple-50': 'text-purple-800',
  'bg-slate-50': 'text-slate-900',
  'bg-slate-100': 'text-slate-900'
};

function collectFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'scripts') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectFiles(full, out);
    else if (['.js', '.jsx'].includes(extname(entry))) out.push(full);
  }
  return out;
}

/** Only rewrite inside string literals that look like a class list. */
const CLASS_LITERAL = /(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g;

const HEX = /\[#[0-9A-Fa-f]{3,8}\]/;

function migrateTokens(source) {
  return source.replace(CLASS_LITERAL, (match, quote, body) => {
    if (!HEX.test(body)) return match;
    // Split while keeping the separators so the original spacing survives.
    const parts = body.split(/(\s+)/);
    const rebuilt = parts.map((token) => mapToken(token)).join('');
    return quote + rebuilt + quote;
  });
}

/**
 * A class list that paints a solid dark surface must not keep a near-black
 * text colour, because that makes the text invisible (1:1 contrast).
 */
function fixDarkSurfaceContrast(source) {
  return source.replace(CLASS_LITERAL, (match, quote, body) => {
    if (!/text-charcoal/.test(body)) return match;
    const tokens = body.split(/\s+/).filter(Boolean);
    const hasDark = tokens.some((t) => DARK_SURFACE.test(t));
    const hasHoverDark = tokens.some((t) => t.startsWith('hover:bg-charcoal') || t.startsWith('hover:bg-slate-9'));
    if (!hasDark && !hasHoverDark) return match;

    const tinted = tokens.map((t) => TINTED_SURFACE[t]).find(Boolean);
    let changed = false;
    const next = tokens.map((token) => {
      if (token === 'text-charcoal' && hasDark) {
        changed = true;
        return 'text-white';
      }
      if (token === 'text-charcoal' && !hasDark && tinted) {
        changed = true;
        return tinted;
      }
      if (token === 'hover:text-charcoal' && (hasDark || hasHoverDark)) {
        changed = true;
        return 'hover:text-white';
      }
      return token;
    });
    if (!changed) return match;
    return quote + next.join(' ') + quote;
  });
}

let touched = 0;
let replaced = 0;

for (const file of collectFiles(SRC)) {
  const original = readFileSync(file, 'utf8');
  if (!HEX.test(original) && !/text-charcoal/.test(original)) continue;
  const before = (original.match(/\[#[0-9A-Fa-f]{3,8}\]/g) || []).length;
  const next = fixDarkSurfaceContrast(migrateTokens(original));
  const after = (next.match(/\[#[0-9A-Fa-f]{3,8}\]/g) || []).length;
  if (next === original) continue;
  writeFileSync(file, next, 'utf8');
  touched += 1;
  replaced += before - after;
}

console.log(`${touched} files changed, ${replaced} hex utilities replaced.`);
