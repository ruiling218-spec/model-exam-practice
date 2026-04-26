export function createControlConsoleModel(simState, options = {}) {
  const selectedEntity =
    (simState.entities ?? []).find((entity) => entity.id === options.selectedEntityId) ?? null;

  return {
    controls: {
      paused: Boolean(simState.paused),
      speed: simState.speed ?? 1,
    },
    eventLog: (simState.events ?? []).map((event) => ({
      tick: event.tick,
      severity: event.severity,
      entityType: event.entityType,
      label: event.label,
    })),
    selectedEntity,
    replay: buildReplayWindow(simState.history ?? [], options),
    performance: {
      fps: simState.metrics?.fps ?? 0,
    },
  };
}

export function buildReplayWindow(history, options = {}) {
  void options;
  return history;
}
