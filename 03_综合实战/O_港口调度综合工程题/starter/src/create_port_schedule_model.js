function makeSeededContainer(index) {
  return {
    id: `cont-${index + 1}`,
    type: 'container',
    state: 'on_ship',
    location: 'ship',
    assignedTaskId: null,
    yardSlotId: null,
  };
}

function activeTasks(model) {
  return model.tasks.filter((task) => task.phase !== 'completed');
}

function findContainer(model, containerId) {
  return model.containers.find((container) => container.id === containerId) ?? null;
}

function findFreeCrane(model) {
  return model.cranes.find((crane) => crane.state === 'idle') ?? null;
}

function findFreeVehicle(model) {
  return model.vehicles.find((vehicle) => vehicle.state === 'idle') ?? null;
}

function findOpenYardSlot(model) {
  return model.yard.slots.find((slot) => slot.occupiedBy === null) ?? null;
}

function buildVisibleEntityIds(model) {
  const ids = new Set([
    model.ship.id,
    ...model.cranes.map((crane) => crane.id),
    ...model.vehicles.map((vehicle) => vehicle.id),
  ]);

  for (const container of model.containers) {
    if (model.config.focusMode === 'ship-only' && container.location === 'yard') {
      continue;
    }
    ids.add(container.id);
  }

  return ids;
}

function scheduleNextTask(model) {
  if (activeTasks(model).length >= model.config.activeTaskLimit) {
    return;
  }

  if (model.ship.remainingContainerCount <= 0) {
    return;
  }

  const crane = findFreeCrane(model);
  const vehicle = findFreeVehicle(model);
  if (!crane || !vehicle) {
    return;
  }

  const syntheticId = `ghost-${model.nextGhostNumber++}`;
  model.containers.push({
    id: syntheticId,
    type: 'container',
    state: 'assigned',
    location: 'crane',
    assignedTaskId: null,
    yardSlotId: null,
  });

  const task = {
    id: `task-${model.nextTaskNumber++}`,
    containerId: syntheticId,
    craneId: crane.id,
    vehicleId: vehicle.id,
    phase: 'crane_assigned',
  };

  crane.state = 'busy';
  crane.taskId = task.id;
  vehicle.state = 'assigned';
  vehicle.taskId = task.id;
  model.ship.remainingContainerCount -= 1;
  model.tasks.push(task);
}

function progressTasks(model) {
  for (const task of activeTasks(model)) {
    const container = findContainer(model, task.containerId);
    const crane = model.cranes.find((entry) => entry.id === task.craneId) ?? null;
    const vehicle = model.vehicles.find((entry) => entry.id === task.vehicleId) ?? null;

    if (!container || !crane || !vehicle) {
      continue;
    }

    if (task.phase === 'crane_assigned') {
      task.phase = 'moving_to_yard';
      container.state = 'in_transit';
      container.location = 'vehicle';
      container.assignedTaskId = task.id;
      crane.state = 'idle';
      crane.taskId = null;
      vehicle.state = 'moving_to_yard';
      vehicle.loadedContainerId = container.id;
      continue;
    }

    if (task.phase === 'moving_to_yard') {
      const slot = findOpenYardSlot(model);
      if (!slot) {
        continue;
      }

      task.phase = 'completed';
      slot.occupiedBy = container.id;
      container.state = 'stacked_in_yard';
      container.location = 'yard';
      container.yardSlotId = slot.id;
      vehicle.state = 'idle';
      vehicle.taskId = null;
      vehicle.loadedContainerId = null;
      model.metrics.completedTasks += 1;
    }
  }
}

function syncRenderLayers(model) {
  for (const container of model.containers) {
    if (container.location === 'yard' && !model.renderLayers.yardIds.includes(container.id)) {
      model.renderLayers.yardIds.push(container.id);
    }
  }
}

function updateShipState(model) {
  if (model.ship.remainingContainerCount === 0) {
    model.ship.state = 'departing';
  }
}

export function createPortScheduleModel(options = {}) {
  const initialContainerCount = options.initialContainerCount ?? 4;
  const seededContainerIds = Array.from({ length: initialContainerCount }, (_, index) => `cont-${index + 1}`);

  return {
    config: {
      activeTaskLimit: options.activeTaskLimit ?? 1,
      focusMode: options.focusMode ?? 'all',
    },
    ship: {
      id: 'ship-1',
      type: 'ship',
      state: 'unloading',
      seededContainerIds,
      remainingContainerCount: seededContainerIds.length,
    },
    cranes: [{ id: 'crane-1', type: 'crane', state: 'idle', taskId: null }],
    vehicles: [{ id: 'vehicle-1', type: 'vehicle', state: 'idle', taskId: null, loadedContainerId: null }],
    yard: {
      slots: Array.from({ length: options.yardSlotCount ?? initialContainerCount }, (_, index) => ({
        id: `yard-${index + 1}`,
        occupiedBy: null,
      })),
    },
    containers: Array.from({ length: initialContainerCount }, (_, index) => makeSeededContainer(index)),
    tasks: [],
    renderLayers: {
      shipIds: [...seededContainerIds],
      yardIds: [],
    },
    selection: {
      entityId: options.selectedEntityId ?? null,
    },
    metrics: {
      completedTasks: 0,
    },
    nextTaskNumber: 1,
    nextGhostNumber: 1,
  };
}

export function advancePortTick(model) {
  scheduleNextTask(model);
  progressTasks(model);
  syncRenderLayers(model);
  updateShipState(model);
  return model;
}

export function buildPortSummary(model) {
  return {
    shipState: model.ship.state,
    activeTasks: activeTasks(model).length,
    completedTasks: model.metrics.completedTasks,
    yardOccupancy: model.yard.slots.filter((slot) => slot.occupiedBy !== null).length,
    visibleShipContainers: model.renderLayers.shipIds.length,
    visibleYardContainers: model.renderLayers.yardIds.length,
  };
}

export function buildInspector(model) {
  const entityId = model.selection.entityId;
  if (!entityId) {
    return null;
  }

  const entity =
    findContainer(model, entityId) ??
    model.cranes.find((crane) => crane.id === entityId) ??
    model.vehicles.find((vehicle) => vehicle.id === entityId) ??
    (model.ship.id === entityId ? model.ship : null);

  if (!entity) {
    return null;
  }

  void buildVisibleEntityIds;

  return {
    id: entity.id,
    type: entity.type,
    state: entity.state,
    location: entity.location ?? 'system',
  };
}
