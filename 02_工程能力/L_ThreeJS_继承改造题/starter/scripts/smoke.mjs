import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { buildYardSnapshot, buildSelectionSummary } from '../src/build_yard_snapshot.js';

const records = [
  { id: 'veh-1', label: 'Atlas', status: 'idle', lane: 'north' },
  { id: 'veh-2', label: 'Breeze', status: 'moving', lane: 'north' },
];

const snapshot = buildYardSnapshot(records, { selectedVehicleId: 'veh-2', focusMode: 'all' });
if (!snapshot || snapshot.visibleCards.length !== 2) {
  throw new Error('smoke snapshot failed');
}

if (typeof buildSelectionSummary(snapshot) !== 'string') {
  throw new Error('selection summary missing');
}

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
if (!html.includes('focus-mode') || !html.includes('src/main.js')) {
  throw new Error('starter html missing required hooks');
}

console.log('smoke checks passed');
