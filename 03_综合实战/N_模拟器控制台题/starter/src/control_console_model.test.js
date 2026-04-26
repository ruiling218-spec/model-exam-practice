import test from 'node:test';
import assert from 'node:assert/strict';

import { buildReplayWindow, createControlConsoleModel } from './create_control_console_model.js';

function sampleState() {
  return {
    paused: false,
    speed: 2,
    entities: [
      { id: 'veh-1', label: 'Atlas', type: 'vehicle', status: 'moving', lastEventTick: 21 },
      { id: 'crane-2', label: 'Crane B', type: 'crane', status: 'busy', lastEventTick: 19 },
    ],
    events: [
      { tick: 18, severity: 'info', entityType: 'vehicle', label: 'vehicle dispatched' },
      { tick: 19, severity: 'warn', entityType: 'crane', label: 'crane overloaded' },
      { tick: 20, severity: 'info', entityType: 'vehicle', label: 'vehicle arrived at yard' },
      { tick: 21, severity: 'error', entityType: 'vehicle', label: 'vehicle stalled' },
    ],
    history: [{ tick: 17 }, { tick: 18 }, { tick: 19 }, { tick: 20 }, { tick: 21 }],
    metrics: {
      fps: 57,
      activeEntities: 2,
      updateCostMs: 3.8,
    },
  };
}

test('event log applies severity and entity-type filters', () => {
  const model = createControlConsoleModel(sampleState(), {
    severityFilter: 'warn-or-higher',
    entityTypeFilter: 'vehicle',
  });

  assert.deepEqual(model.eventLog, [
    { tick: 21, severity: 'error', entityType: 'vehicle', label: 'vehicle stalled' },
  ]);
});

test('selected entity inspector returns the required detail card fields', () => {
  const model = createControlConsoleModel(sampleState(), {
    selectedEntityId: 'veh-1',
  });

  assert.deepEqual(model.selectedEntity, {
    id: 'veh-1',
    label: 'Atlas',
    type: 'vehicle',
    status: 'moving',
    lastEventTick: 21,
    statusTone: 'active',
    inspectorSummary: 'Atlas · vehicle · last event 21',
  });
});

test('replay window respects cursorTick and windowSize', () => {
  const replay = buildReplayWindow(sampleState().history, {
    cursorTick: 20,
    windowSize: 2,
  });

  assert.deepEqual(replay, [{ tick: 19 }, { tick: 20 }]);
});

test('performance panel exposes fps, activeEntities, and updateCostMs', () => {
  const model = createControlConsoleModel(sampleState(), {});

  assert.deepEqual(model.performance, {
    fps: 57,
    activeEntities: 2,
    updateCostMs: 3.8,
  });
});
