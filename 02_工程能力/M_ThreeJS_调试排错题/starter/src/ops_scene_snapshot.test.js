import test from 'node:test';
import assert from 'node:assert/strict';

import {
  advanceVehiclePhase,
  buildOpsSceneSnapshot,
  buildSpritePlan,
  pickEntityFromHits,
} from './build_ops_scene_snapshot.js';

function hexToRgb(hex) {
  const normalized = hex.replace('#', '');
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function isReadableWarmAlertColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  return r >= 200 && g >= 120 && b <= 120 && r > g && g >= b;
}

test('night active beacons stay visually readable and warm', () => {
  const snapshot = buildOpsSceneSnapshot({
    timeOfDay: 'night',
    beacons: [{ id: 'b-1', active: true }],
    vehicles: [],
    staticBeaconCount: 4,
  });

  assert.ok(isReadableWarmAlertColor(snapshot.beacons[0].emissiveHex));
});

test('recovering vehicles advance instead of stalling while consuming one retry', () => {
  const next = advanceVehiclePhase({
    id: 'veh-7',
    status: 'recovering',
    retryBudget: 2,
  });

  assert.notEqual(next.status, 'recovering');
  assert.equal(next.retryBudget, 1);
});

test('static beacon sprite cost stays linear when vehicle count grows', () => {
  const smallPlan = buildSpritePlan({
    vehicles: [{ id: 'veh-1' }],
    staticBeaconCount: 6,
  });
  const largePlan = buildSpritePlan({
    vehicles: [{ id: 'veh-1' }, { id: 'veh-2' }, { id: 'veh-3' }],
    staticBeaconCount: 6,
  });

  assert.equal(largePlan.spriteCount - smallPlan.spriteCount, 2);
  assert.ok(largePlan.spriteCount < 15);
});

test('picking ignores invalid hits and chooses the nearest valid entity', () => {
  const picked = pickEntityFromHits([
    { distance: 8, entityId: null },
    { distance: 3, entityId: 'veh-9' },
    { distance: 1.5, entityId: 'beacon-2' },
  ]);

  assert.equal(picked, 'beacon-2');
});
