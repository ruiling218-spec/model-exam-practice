import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { buildOpsSceneSnapshot } from '../src/build_ops_scene_snapshot.js';

const snapshot = buildOpsSceneSnapshot({
  timeOfDay: 'night',
  beacons: [{ id: 'b-1', active: true }],
  vehicles: [{ id: 'veh-1', status: 'running' }],
  selectedId: null,
  staticBeaconCount: 4,
});

if (!snapshot || snapshot.beacons.length !== 1) {
  throw new Error('smoke snapshot failed');
}

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
if (!html.includes('status-label') || !html.includes('src/main.js')) {
  throw new Error('starter html missing required hooks');
}

console.log('smoke checks passed');
