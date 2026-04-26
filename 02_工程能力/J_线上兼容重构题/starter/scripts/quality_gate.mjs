import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(here, '..', 'src', 'build_release_rollup.js');
const source = readFileSync(target, 'utf8');
const signature = 'export function buildReleaseRollup';
const start = source.indexOf(signature);

if (start === -1) {
  console.error('Could not find buildReleaseRollup export.');
  process.exit(1);
}

const paramsEnd = source.indexOf(') {', start);
const braceStart = source.indexOf('{', paramsEnd === -1 ? start : paramsEnd);
let depth = 0;
let end = -1;
for (let index = braceStart; index < source.length; index += 1) {
  const char = source[index];
  if (char === '{') {
    depth += 1;
  } else if (char === '}') {
    depth -= 1;
    if (depth === 0) {
      end = index;
      break;
    }
  }
}

if (end === -1) {
  console.error('Could not determine buildReleaseRollup boundaries.');
  process.exit(1);
}

const functionLines = source.slice(start, end + 1).split(/\r?\n/).length;
const errors = [];
if (functionLines > 75) {
  errors.push(`buildReleaseRollup is too large (${functionLines} lines). Extract helpers while keeping compatibility.`);
}
if (/records\s*\.\s*sort\s*\(/.test(source)) {
  errors.push('Do not sort caller-owned input arrays in place.');
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error);
  }
  process.exit(1);
}

console.log('quality ok');
