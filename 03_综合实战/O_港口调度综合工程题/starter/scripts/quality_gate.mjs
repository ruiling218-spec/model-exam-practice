import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const source = readFileSync(resolve(process.cwd(), 'src/create_port_schedule_model.js'), 'utf8');

for (const requiredId of [
  'scene-root',
  'control-panel',
  'task-panel',
  'inspector-panel',
  'yard-summary',
  'focus-toggle',
]) {
  if (!html.includes(requiredId)) {
    console.error(`missing required html hook: ${requiredId}`);
    process.exit(1);
  }
}

for (const requiredToken of [
  'createPortScheduleModel',
  'advancePortTick',
  'buildPortSummary',
  'buildInspector',
]) {
  if (!source.includes(requiredToken)) {
    console.error(`missing required export token: ${requiredToken}`);
    process.exit(1);
  }
}

console.log('quality gate passed');
