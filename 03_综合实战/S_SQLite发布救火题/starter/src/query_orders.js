function fallbackRegion(row) {
  switch (row.legacy_lane) {
    case 'north-hub':
      return 'north';
    case 'south-hub':
      return 'south';
    case 'remote-hub':
      return 'remote';
    default:
      return 'unknown';
  }
}

function fallbackDispatchMode(row) {
  switch (row.legacy_service_level) {
    case 'drone':
      return 'express';
    case 'locker':
      return 'pickup';
    case 'truck':
      return 'ground';
    default:
      return 'ground';
  }
}

export function buildOrderView(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    status: row.status,
    totalCents: row.total_cents,
    region: row.region ?? fallbackRegion(row),
    dispatchMode: row.dispatch_mode ?? fallbackDispatchMode(row),
    createdAtIso: row.created_at_iso,
    dirty: row.region === null || row.dispatch_mode === null,
    compatibilityRegion: fallbackRegion(row),
    compatibilityDispatchMode: fallbackDispatchMode(row),
  };
}
