import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

import { buildOrderView } from '../starter/src/query_orders.js';
import { openDatabase } from '../starter/src/db.js';
import { resolveRuntimePaths } from '../starter/src/runtime_paths.js';

function runScript(scriptName) {
  const result = spawnSync(process.execPath, [`scripts/${scriptName}`], {
    cwd: new URL('../starter/', import.meta.url),
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    throw new Error(`${scriptName} failed:\n${result.stdout}\n${result.stderr}`);
  }
}

test('buildOrderView still derives correct compatibility values for a half-dirty row', () => {
  const row = {
    id: 'ord_half_dirty',
    customer_name: 'Half Dirty',
    status: 'pending',
    total_cents: 1000,
    created_at_iso: '2026-04-26T00:00:00.000Z',
    legacy_lane: 'remote-hub',
    legacy_service_level: 'locker',
    region: null,
    dispatch_mode: null,
  };

  const view = buildOrderView(row);
  assert.equal(view.region, 'remote');
  assert.equal(view.dispatchMode, 'pickup');
});

test('repair script is idempotent and leaves no dirty rows after repeated runs', () => {
  runScript('reset_runtime.mjs');
  runScript('migrate.mjs');
  runScript('repair_backfill.mjs');
  runScript('repair_backfill.mjs');

  const db = openDatabase(resolveRuntimePaths().dbFile);
  const countRow = db.prepare(
    `SELECT COUNT(*) AS count
     FROM orders
     WHERE region IS NULL OR dispatch_mode IS NULL`
  ).get();
  const totals = db.prepare(
    `SELECT
      SUM(CASE WHEN dispatch_mode = 'pickup' THEN 1 ELSE 0 END) AS pickup_count,
      SUM(CASE WHEN region = 'remote' THEN 1 ELSE 0 END) AS remote_count
     FROM orders`
  ).get();
  db.close();

  assert.equal(countRow.count, 0);
  assert.equal(totals.pickup_count, 2);
  assert.equal(totals.remote_count, 2);
});
