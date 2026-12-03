/**
 * Fixes the logger import path in files where the module lives deeper than
 * one level below src/ (for example src/services/ai/).
 */
const fs = require('fs');
const path = require('path');

const SRC = path.resolve(__dirname, '../src');

const walk = (dir, out = []) => {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else if (entry.endsWith('.js')) out.push(full);
  }
  return out;
};

let fixed = 0;

for (const file of walk(SRC)) {
  const original = fs.readFileSync(file, 'utf8');
  if (!/logger\.(info|warn|error|debug)\(/.test(original)) continue;

  const depth = path.relative(SRC, path.dirname(file)).split(path.sep).filter(Boolean).length;
  const relative = depth === 0 ? './utils/logger' : `${'../'.repeat(depth)}utils/logger`;

  const pattern = /const logger = require\('(\.[^']*utils\/logger|\.\/logger)'\);/;
  const match = pattern.exec(original);
  if (!match) continue;
  if (match[1] === relative) continue;

  const next = original.replace(pattern, `const logger = require('${relative}');`);
  fs.writeFileSync(file, next, 'utf8');
  fixed += 1;
  console.log(`${file.replace(SRC, '')}: ${match[1]} -> ${relative}`);
}

console.log(`\n${fixed} import paths fixed.`);
