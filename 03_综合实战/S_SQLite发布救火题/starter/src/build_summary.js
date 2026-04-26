import { buildOrderView } from './query_orders.js';

export function buildSummary(rows) {
  const byRegion = { north: 0, south: 0, remote: 0 };
  const byDispatchMode = { ground: 0, express: 0, pickup: 0 };

  let dirtyOrders = 0;

  for (const row of rows) {
    if (row.region === null || row.dispatch_mode === null) {
      dirtyOrders += 1;
    }

    const view = buildOrderView(row);

    if (byRegion[view.region] !== undefined) {
      byRegion[view.region] += 1;
    }

    if (byDispatchMode[view.dispatchMode] !== undefined) {
      byDispatchMode[view.dispatchMode] += 1;
    }
  }

  return {
    totalOrders: rows.length,
    dirtyOrders,
    byRegion,
    byDispatchMode,
  };
}
