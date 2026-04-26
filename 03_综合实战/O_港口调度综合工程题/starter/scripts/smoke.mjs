import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  advancePortTick,
  buildInspector,
  buildPortSummary,
  createPortScheduleModel,
} from '../src/create_port_schedule_model.js';

const model = createPortScheduleModel({
  selectedEntityId: 'cont-1',
  initialContainerCount: 3,
  activeTaskLimit: 1,
});

advancePortTick(model);

const summary = buildPortSummary(model);
const inspector = buildInspector(model);
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

if (!summary || typeof summary.shipState !== 'string') {
  throw new Error('summary smoke failed');
}

if (!inspector || inspector.id !== 'cont-1') {
  throw new Error('inspector smoke failed');
}

if (!html.includes('focus-toggle') || !html.includes('task-body')) {
  throw new Error('starter html missing required hooks');
}

console.log('smoke checks passed');
