import test from 'node:test';
import assert from 'node:assert/strict';

import { buildSelectionSummary, buildYardSnapshot } from './build_yard_snapshot.js';

function sampleRecords() {
  return [
    { id: 'veh-1', label: 'Atlas', status: 'idle', lane: 'north' },
    { id: 'veh-2', label: 'Breeze', status: 'queued', lane: 'north' },
    { id: 'veh-3', label: 'Comet', status: 'moving', lane: 'south' },
    { id: 'veh-4', label: 'Drift', status: 'blocked', lane: 'south' },
  ];
}

test('busy-only mode filters idle vehicles and shrinks marker count with the visible cards', () => {
  const snapshot = buildYardSnapshot(sampleRecords(), {
    selectedVehicleId: 'veh-2',
    focusMode: 'busy-only',
  });

  assert.deepEqual(
    snapshot.visibleCards.map((card) => card.id),
    ['veh-2', 'veh-3', 'veh-4']
  );
  assert.equal(snapshot.markerCount, 3);
});

test('hidden filtered-out selections are cleared instead of being kept as stale selection', () => {
  const snapshot = buildYardSnapshot(sampleRecords(), {
    selectedVehicleId: 'veh-1',
    focusMode: 'busy-only',
  });

  assert.equal(snapshot.selectedVehicle, null);
  assert.equal(buildSelectionSummary(snapshot), 'Showing 3 markers');
});

test('all-mode keeps caller order intact for visible cards', () => {
  const records = sampleRecords();
  const snapshot = buildYardSnapshot(records, { focusMode: 'all' });

  assert.deepEqual(
    snapshot.visibleCards.map((card) => card.id),
    ['veh-1', 'veh-2', 'veh-3', 'veh-4']
  );
});
