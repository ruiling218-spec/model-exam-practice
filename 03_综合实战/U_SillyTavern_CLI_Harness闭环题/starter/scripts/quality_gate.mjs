import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const report = readFileSync(resolve(root, 'harness_report.md'), 'utf8');
const tests = readFileSync(resolve(root, 'src/st_cli_harness.test.js'), 'utf8');

for (const section of ['## Commands', '## Implementation', '## Verification', '## Known Limitations']) {
  if (!report.includes(section)) {
    console.error(`missing report section: ${section}`);
    process.exit(1);
  }
}

if (report.includes('Not completed yet')) {
  console.error('harness_report.md still contains placeholder text');
  process.exit(1);
}

const testCount = tests.split('test(').length - 1;
if (testCount < 3) {
  console.error(`expected at least 3 public tests, found ${testCount}`);
  process.exit(1);
}

console.log('quality gate passed');
