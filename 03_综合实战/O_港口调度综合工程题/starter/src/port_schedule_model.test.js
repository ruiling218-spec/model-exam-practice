import test from 'node:test';
import assert from 'node:assert/strict';

import {
  advancePortTick,
  buildInspector,
  buildPortSummary,
  createPortScheduleModel,
} from './create_port_schedule_model.js';

function runTicks(model, count) {
  for (let index = 0; index < count; index += 1) {
    advancePortTick(model);
  }
  return model;
}

test('scheduler binds tasks to seeded ship containers instead of synthetic ids', () => {
  const model = createPortScheduleModel({ initialContainerCount: 2, activeTaskLimit: 1 });

  advancePortTick(model);

  assert.equal(model.tasks.length, 1);
  assert.equal(model.ship.seededContainerIds.includes(model.tasks[0].containerId), true);
});

test('ship does not depart while real containers or active tasks still exist', () => {
  const model = createPortScheduleModel({ initialContainerCount: 1, activeTaskLimit: 1 });

  advancePortTick(model);

  const realContainersNotInYard = model.containers.filter(
    (container) =>
      model.ship.seededContainerIds.includes(container.id) && container.location !== 'yard'
  );
  const unfinishedTasks = model.tasks.filter((task) => task.phase !== 'completed');

  if (realContainersNotInYard.length > 0 || unfinishedTasks.length > 0) {
    assert.notEqual(model.ship.state, 'departing');
  }

  runTicks(model, 5);

  assert.equal(model.ship.state, 'departing');
});

test('moved real containers leave ship layer and appear exactly once in yard layer', () => {
  const model = createPortScheduleModel({ initialContainerCount: 1, activeTaskLimit: 1 });
  const seededId = model.ship.seededContainerIds[0];

  runTicks(model, 4);

  assert.equal(model.renderLayers.shipIds.filter((id) => id === seededId).length, 0);
  assert.equal(model.renderLayers.yardIds.filter((id) => id === seededId).length, 1);
});

test('ship-only focus clears stale selection for yard-only containers', () => {
  const model = createPortScheduleModel({
    initialContainerCount: 1,
    activeTaskLimit: 1,
    focusMode: 'ship-only',
    selectedEntityId: 'cont-1',
  });

  runTicks(model, 4);

  assert.equal(model.selection.entityId, null);
  assert.equal(buildInspector(model), null);
});

test('summary is derived from truthful container placement', () => {
  const model = createPortScheduleModel({ initialContainerCount: 1, activeTaskLimit: 1 });

  runTicks(model, 4);

  assert.deepEqual(buildPortSummary(model), {
    shipState: 'departing',
    activeTasks: 0,
    completedTasks: 1,
    yardOccupancy: 1,
    visibleShipContainers: 0,
    visibleYardContainers: 1,
  });
});
