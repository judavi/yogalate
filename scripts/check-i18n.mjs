import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

function flatten(value, prefix = '') {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flatten(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, nested]) => flatten(nested, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function load(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function compare(label, leftPath, rightPath) {
  const left = new Set(flatten(load(leftPath)));
  const right = new Set(flatten(load(rightPath)));
  const missingInRight = [...left].filter((key) => !right.has(key));
  const missingInLeft = [...right].filter((key) => !left.has(key));
  if (missingInRight.length || missingInLeft.length) {
    console.error(`i18n mismatch in ${label}`);
    if (missingInRight.length) console.error(`  missing in ${rightPath}: ${missingInRight.join(', ')}`);
    if (missingInLeft.length) console.error(`  missing in ${leftPath}: ${missingInLeft.join(', ')}`);
    return false;
  }
  return true;
}

const uiOk = compare('UI strings', 'src/locales/ui/en.json', 'src/locales/ui/es.json');
const posesOk = compare('pose content', 'src/locales/poses/en.json', 'src/locales/poses/es.json');
const sequencesOk = compare('sequence content', 'src/locales/sequences/en.json', 'src/locales/sequences/es.json');

if (!uiOk || !posesOk || !sequencesOk) {
  process.exit(1);
}

console.log('i18n key parity check passed for en/es UI, pose, and sequence files.');
