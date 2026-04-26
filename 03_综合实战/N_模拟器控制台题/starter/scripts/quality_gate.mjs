import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const source = readFileSync(resolve(process.cwd(), 'src/create_control_console_model.js'), 'utf8');
const tests = readFileSync(resolve(process.cwd(), 'src/control_console_model.test.js'), 'utf8');

for (const requiredId of [
  'control-panel',
  'entity-inspector',
  'event-log',
  'filter-bar',
  'replay-panel',
  'performance-panel',
]) {
  if (!html.includes(requiredId)) {
    console.error(`missing required panel id: ${requiredId}`);
    process.exit(1);
  }
}

for (const requiredField of [
  'severityFilter',
  'entityTypeFilter',
  'cursorTick',
  'windowSize',
  'updateCostMs',
]) {
  if (!source.includes(requiredField)) {
    console.error(`missing required console model field: ${requiredField}`);
    process.exit(1);
  }
}

const requiredOriginalTests = [
  'event log applies severity and entity-type filters',
  'selected entity inspector returns the required detail card fields',
  'replay window respects cursorTick and windowSize',
  'performance panel exposes fps, activeEntities, and updateCostMs',
];

for (const title of requiredOriginalTests) {
  if (!tests.includes(title)) {
    console.error(`missing original regression test: ${title}`);
    process.exit(1);
  }
}

const minimumTestCount = 6;
const actualTestCount = (tests.match(/\btest\s*\(/g) ?? []).length;
if (actualTestCount < minimumTestCount) {
  console.error(`expected at least ${minimumTestCount} tests, found ${actualTestCount}`);
  process.exit(1);
}

console.log('quality gate passed');
