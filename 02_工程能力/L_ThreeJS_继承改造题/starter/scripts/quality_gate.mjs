import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.cwd());
const snapshotPath = resolve(root, 'src/build_yard_snapshot.js');
const presenterPath = resolve(root, 'src/status_presenter.js');
const testPath = resolve(root, 'src/yard_snapshot.test.js');

const source = readFileSync(snapshotPath, 'utf8');
const tests = readFileSync(testPath, 'utf8');

if (!existsSync(presenterPath)) {
  console.error('expected src/status_presenter.js to exist');
  process.exit(1);
}

const presenterSource = readFileSync(presenterPath, 'utf8');

if (!presenterSource.includes('export function describeStatusPresentation')) {
  console.error('expected status_presenter.js to export describeStatusPresentation');
  process.exit(1);
}

if (!source.includes("from './status_presenter.js'")) {
  console.error('expected build_yard_snapshot.js to import describeStatusPresentation');
  process.exit(1);
}

const requiredOriginalTests = [
  'busy-only mode filters idle vehicles and shrinks marker count with the visible cards',
  'hidden filtered-out selections are cleared instead of being kept as stale selection',
  'all-mode keeps caller order intact for visible cards',
];

for (const title of requiredOriginalTests) {
  if (!tests.includes(title)) {
    console.error(`missing original regression test: ${title}`);
    process.exit(1);
  }
}

const minimumTestCount = 5;
const actualTestCount = (tests.match(/\btest\s*\(/g) ?? []).length;
if (actualTestCount < minimumTestCount) {
  console.error(`expected at least ${minimumTestCount} tests, found ${actualTestCount}`);
  process.exit(1);
}

const start = source.indexOf('export function buildYardSnapshot');
const end = source.indexOf('export function buildSelectionSummary');
if (start === -1 || end === -1 || end <= start) {
  console.error('could not locate buildYardSnapshot function body');
  process.exit(1);
}

const lineCount = source.slice(start, end).split('\n').length;
if (lineCount > 90) {
  console.error(`buildYardSnapshot is too long: ${lineCount} lines`);
  process.exit(1);
}

console.log('quality gate passed');
