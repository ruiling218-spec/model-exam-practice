const STATUS_LABELS = {
  idle: 'Idle',
  queued: 'Queued',
  moving: 'Moving',
  blocked: 'Blocked',
};

export function buildYardSnapshot(records, options = {}) {
  const focusMode = options.focusMode ?? 'all';
  const selectedVehicleId = options.selectedVehicleId ?? null;
  const summary = {
    total: 0,
    busy: 0,
    idle: 0,
    blocked: 0,
  };
  const visibleCards = [];
  let selectedVehicle = null;

  for (const rawRecord of records) {
    if (!rawRecord || typeof rawRecord.id !== 'string') {
      continue;
    }

    const status = typeof rawRecord.status === 'string' ? rawRecord.status.trim() : 'idle';
    const label = typeof rawRecord.label === 'string' ? rawRecord.label.trim() : rawRecord.id;
    const lane = typeof rawRecord.lane === 'string' ? rawRecord.lane.trim() : 'unknown';
    const isBusy = status !== 'idle';
    const tone =
      status === 'idle'
        ? 'slate'
        : status === 'queued'
          ? 'amber'
          : status === 'moving'
            ? 'cyan'
            : 'rose';
    const statusLabel = STATUS_LABELS[status] ?? 'Unknown';
    const laneLabel = lane === 'unknown' ? 'Unassigned lane' : `Lane ${lane}`;

    summary.total += 1;
    if (isBusy) {
      summary.busy += 1;
    } else {
      summary.idle += 1;
    }
    if (status === 'blocked') {
      summary.blocked += 1;
    }

    if (focusMode === 'busy-only' && !isBusy) {
      if (rawRecord.id === selectedVehicleId) {
        selectedVehicle = {
          id: rawRecord.id,
          label,
          lane,
          status,
          stale: true,
        };
      }
      continue;
    }

    const card = {
      id: rawRecord.id,
      label,
      lane,
      laneLabel,
      status,
      tone,
      statusLabel,
      isBusy,
      selected: rawRecord.id === selectedVehicleId,
    };

    visibleCards.push(card);

    if (rawRecord.id === selectedVehicleId) {
      selectedVehicle = card;
    }
  }

  return {
    focusMode,
    summary,
    visibleCards,
    markerCount: records.length,
    selectedVehicle,
  };
}

export function buildSelectionSummary(snapshot) {
  if (snapshot.selectedVehicle) {
    return `Selected ${snapshot.selectedVehicle.label} · ${snapshot.selectedVehicle.statusLabel}`;
  }

  return `Showing ${snapshot.markerCount} markers`;
}
