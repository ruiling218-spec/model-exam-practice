export function buildOpsSceneSnapshot(state) {
  const beacons = (state.beacons ?? []).map((beacon) => ({
    id: beacon.id,
    active: Boolean(beacon.active),
    emissiveHex: state.timeOfDay === 'night' && beacon.active ? '#223344' : '#526279',
  }));

  return {
    beacons,
    drawPlan: buildSpritePlan({
      vehicles: state.vehicles ?? [],
      staticBeaconCount: state.staticBeaconCount ?? 0,
    }),
    statusLabel: state.selectedId ? `Selected ${state.selectedId}` : 'No selection',
  };
}

export function advanceVehiclePhase(vehicle) {
  if (vehicle.status === 'recovering' && vehicle.retryBudget > 0) {
    return { ...vehicle };
  }

  return vehicle;
}

export function buildSpritePlan({ vehicles, staticBeaconCount }) {
  return {
    spriteCount: staticBeaconCount * Math.max(1, vehicles.length) + vehicles.length,
    staticBeaconCount,
    vehicleSpriteCount: vehicles.length,
  };
}

export function pickEntityFromHits(hits) {
  return hits.length > 0 ? hits[0].entityId ?? null : null;
}
