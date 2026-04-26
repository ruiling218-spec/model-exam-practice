import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(process.cwd(), 'src/build_ops_scene_snapshot.js'), 'utf8');
const tests = readFileSync(resolve(process.cwd(), 'src/ops_scene_snapshot.test.js'), 'utf8');

for (const required of [
  'export function buildOpsSceneSnapshot',
  'export function advanceVehiclePhase',
  'export function buildSpritePlan',
  'export function pickEntityFromHits',
]) {
  if (!source.includes(required)) {
    console.error(`missing required export: ${required}`);
    process.exit(1);
  }
}

const requiredOriginalTests = [
  'night active beacons stay visually readable',
  'recovering vehicles advance instead of stalling',
  'static beacon sprite cost stays linear',
  'picking ignores invalid hits',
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
