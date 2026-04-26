import test from 'node:test';
import assert from 'node:assert/strict';

import {
  advancePortTick,
  buildPortSummary,
  createPortScheduleModel,
} from '../starter/src/create_port_schedule_model.js';

function runTicks(model, count) {
  for (let index = 0; index < count; index += 1) {
    advancePortTick(model);
  }
  return model;
}

test('ship does not depart when yard capacity prevents all seeded containers from landing', () => {
  const model = createPortScheduleModel({
    initialContainerCount: 2,
    activeTaskLimit: 1,
    yardSlotCount: 1,
  });

  runTicks(model, 8);

  const seededNotInYard = model.containers.filter(
    (container) => model.ship.seededContainerIds.includes(container.id) && container.location !== 'yard',
  );
  const summary = buildPortSummary(model);

  assert.equal(summary.yardOccupancy, 1);
  assert.equal(seededNotInYard.length, 1);
  assert.notEqual(model.ship.state, 'departing');
});
