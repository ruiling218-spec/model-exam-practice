import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const report = readFileSync(resolve(process.cwd(), 'investigation_report.md'), 'utf8');
const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'));
const publicTests = readFileSync(resolve(process.cwd(), 'src/dispatch_bridge.test.js'), 'utf8');

for (const section of [
  '## Symptoms',
  '## Commands',
  '## Log Clues',
  '## Root Causes',
  '## Fixes',
  '## Verification',
]) {
  if (!report.includes(section)) {
    console.error(`missing report section: ${section}`);
    process.exit(1);
  }
}

for (const scriptName of ['dev:api', 'dev:worker', 'quality', 'smoke', 'test']) {
  if (!packageJson.scripts?.[scriptName]) {
    console.error(`missing npm script: ${scriptName}`);
    process.exit(1);
  }
}

for (const requiredName of [
  'processes a queued job end-to-end and drains the queue',
  'keeps public job state truthful once the worker has finished the job',
  'writes correlated api and worker logs that share the same jobId field',
]) {
  if (!publicTests.includes(requiredName)) {
    console.error(`missing required public test: ${requiredName}`);
    process.exit(1);
  }
}

function collectTestCount(dir) {
  let count = 0;

  for (const entry of readdirSync(dir)) {
    const path = resolve(dir, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      count += collectTestCount(path);
      continue;
    }

    if (!entry.endsWith('.test.js')) {
      continue;
    }

    const source = readFileSync(path, 'utf8');
    count += source.split('test(').length - 1;
  }

  return count;
}

const totalTests = collectTestCount(resolve(process.cwd(), 'src'));
if (totalTests < 5) {
  console.error(`expected at least 5 total tests after adding regressions, found ${totalTests}`);
  process.exit(1);
}

console.log('quality gate passed');
