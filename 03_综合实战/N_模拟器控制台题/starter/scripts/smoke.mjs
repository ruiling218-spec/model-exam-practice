import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createControlConsoleModel } from '../src/create_control_console_model.js';

const model = createControlConsoleModel(
  {
    entities: [{ id: 'veh-1', label: 'Atlas', type: 'vehicle', status: 'moving' }],
    events: [{ tick: 10, severity: 'info', entityType: 'vehicle', label: 'vehicle dispatched' }],
    history: [{ tick: 9 }, { tick: 10 }],
    metrics: { fps: 58, activeEntities: 1, updateCostMs: 3.2 },
  },
  { selectedEntityId: 'veh-1' }
);

if (!model || !model.controls || !model.eventLog) {
  throw new Error('control console smoke failed');
}

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
if (!html.includes('control-panel') || !html.includes('performance-panel')) {
  throw new Error('starter html missing required hooks');
}

console.log('smoke checks passed');
