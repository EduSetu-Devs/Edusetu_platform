/**
 * Replaces ad-hoc `console.*` calls in the server with the structured pino
 * logger that is already wired into the HTTP request pipeline.
 *
 *   console.log('x')                 -> logger.info('x')
 *   console.warn('x')                -> logger.warn('x')
 *   console.error('[Tag]:', e.msg)   -> logger.error({ err: e.msg }, '[Tag]:')
 */
const fs = require('fs');
const path = require('path');

const SRC = path.resolve(__dirname, '../src');
const LOGGER = path.join(SRC, 'utils', 'logger.js');

const LEVEL = { log: 'info', warn: 'warn', error: 'error' };

const walk = (dir, out = []) => {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (entry.endsWith('.js')) out.push(full);
  }
  return out;
};

const LOG_CALL = /console\.(log|warn|error)\(/g;

let touched = 0;
let converted = 0;

for (const file of walk(SRC)) {
  if (file === LOGGER) continue;
  const original = fs.readFileSync(file, 'utf8');
  if (!LOG_CALL.test(original)) continue;
  LOG_CALL.lastIndex = 0;

  let next = original;

  // Two-argument form: a tag followed by an error value.
  next = next.replace(
    /console\.(log|warn|error)\(\s*(['"`][^'"`]*['"`])\s*,\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\)/g,
    (match, level, tag, value) => {
      converted += 1;
      return `logger.${LEVEL[level]}({ err: ${value} }, ${tag})`;
    }
  );

  // Remaining calls: a single argument, or an argument list we keep intact.
  next = next.replace(
    /console\.(log|warn|error)\(/g,
    (match, level) => {
      converted += 1;
      return `logger.${LEVEL[level]}(`;
    }
  );

  if (next === original) continue;

  // Make sure the logger is imported.
  if (!/require\(['"][^'"]*utils\/logger['"]\)/.test(next) && !/require\(['"]\.\/logger['"]\)/.test(next)) {
    const relative = path.basename(path.dirname(file)) === 'utils' ? './logger' : '../utils/logger';
    const requireLine = `const logger = require('${relative}');\n`;
    const lines = next.split('\n');
    // Insert after the last top-level require at the head of the file.
    let insertAt = 0;
    for (let i = 0; i < Math.min(lines.length, 40); i += 1) {
      if (/^const .* = require\(/.test(lines[i])) insertAt = i + 1;
      if (lines[i].trim() === '') continue;
      if (!/^const .* = require\(/.test(lines[i]) && insertAt > 0) break;
    }
    lines.splice(insertAt, 0, requireLine.replace(/\n$/, ''));
    next = lines.join('\n');
  }

  fs.writeFileSync(file, next, 'utf8');
  touched += 1;
}

console.log(`${touched} files updated, ${converted} console calls converted.`);
