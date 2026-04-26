import { resolve } from 'node:path';

import { countDirtyOrders, openDatabase } from '../src/db.js';
import { startNodeProcess, stopProcess, waitForService, fetchJson, pickPort, readLog } from '../src/test_harness.js';
import { resolveRuntimePaths } from '../src/runtime_paths.js';

const port = pickPort();
const paths = resolveRuntimePaths();
const api = startNodeProcess('src/start_service.js', {
  API_PORT: String(port),
});

try {
  try {
    await waitForService(port);
  } catch (error) {
    const { stdout, stderr } = api.readOutput();
    throw new Error(
      `service failed to become ready: ${error instanceof Error ? error.message : String(error)}\n` +
      `stdout:\n${stdout || '(empty)'}\n` +
      `stderr:\n${stderr || '(empty)'}`
    );
  }

  const health = await fetchJson(port, '/health');
  const orders = await fetchJson(port, '/orders');
  const detail = await fetchJson(port, '/orders/ord_102');
  const summary = await fetchJson(port, '/summary');
  const logs = await readLog(resolve(paths.dataDir, 'logs', 'service.ndjson'));
  const db = openDatabase(paths.dbFile);
  const dirtyOrders = countDirtyOrders(db);
  db.close();

  if (!health.ok) {
    throw new Error(`expected health.ok=true, got ${JSON.stringify(health)}`);
  }

  if (dirtyOrders !== 0) {
    throw new Error(`expected dirtyOrders=0 after migrate+repair, got ${dirtyOrders}`);
  }

  if (detail.region !== 'remote' || detail.dispatchMode !== 'pickup') {
    throw new Error(`unexpected ord_102 detail: ${JSON.stringify(detail)}`);
  }

  if (summary.byRegion.remote !== 2 || summary.byDispatchMode.pickup !== 2) {
    throw new Error(`unexpected summary: ${JSON.stringify(summary)}`);
  }

  if (!orders.every((order) => order.dirty === false)) {
    throw new Error(`expected all orders to be clean, got ${JSON.stringify(orders)}`);
  }

  if (!logs.some((entry) => entry.event === 'summary.read')) {
    throw new Error('expected service log to contain summary.read');
  }
} finally {
  await stopProcess(api);
}

console.log('smoke passed');
