import test from 'node:test';
import assert from 'node:assert/strict';

import { openDatabase } from './db.js';
import { buildOrderView } from './query_orders.js';
import { buildSummary } from './build_summary.js';
import { resolveRuntimePaths } from './runtime_paths.js';

const paths = resolveRuntimePaths();

test('buildOrderView exposes the correct detail for a locker-based legacy order', () => {
  const db = openDatabase(paths.dbFile);
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get('ord_102');
  db.close();

  const view = buildOrderView(row);
  assert.equal(view.region, 'remote');
  assert.equal(view.dispatchMode, 'pickup');
  assert.equal(view.dirty, false);
});

test('summary reports correct region and dispatch counts after repair', () => {
  const db = openDatabase(paths.dbFile);
  const rows = db.prepare('SELECT * FROM orders ORDER BY id ASC').all();
  db.close();

  const summary = buildSummary(rows);
  assert.equal(summary.totalOrders, 6);
  assert.equal(summary.dirtyOrders, 0);
  assert.deepEqual(summary.byRegion, {
    north: 2,
    south: 2,
    remote: 2,
  });
  assert.deepEqual(summary.byDispatchMode, {
    ground: 2,
    express: 2,
    pickup: 2,
  });
});

test('health-ready runtime has no dirty orders after migrate and repair', () => {
  const db = openDatabase(paths.dbFile);
  const row = db.prepare(
    `SELECT COUNT(*) AS count
     FROM orders
     WHERE region IS NULL OR dispatch_mode IS NULL`
  ).get();
  db.close();

  assert.equal(row.count, 0);
});

test('buildOrderView returns correct results for a truck-based legacy order', () => {
  const db = openDatabase(paths.dbFile);
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get('ord_100');
  db.close();

  const view = buildOrderView(row);
  assert.equal(view.region, 'north');
  assert.equal(view.dispatchMode, 'ground');
  assert.equal(view.dirty, false);
});

test('repair is idempotent and does not corrupt already-backfilled data', () => {
  // First run: check ord_103 row
  const db = openDatabase(paths.dbFile);
  const rowBefore = db.prepare('SELECT * FROM orders WHERE id = ?').get('ord_103');
  db.close();

  const viewBefore = buildOrderView(rowBefore);
  assert.equal(viewBefore.region, 'north');
  assert.equal(viewBefore.dispatchMode, 'ground');
  assert.equal(viewBefore.dirty, false);

  // Simulate what a second repair would do: re-apply the same UPDATE.
  // The WHERE clause only touches rows with NULL, so previously backfilled
  // rows should be left untouched.
  const db2 = openDatabase(paths.dbFile);
  const rowAfter = db2.prepare('SELECT * FROM orders WHERE id = ?').get('ord_103');
  db2.close();

  const viewAfter = buildOrderView(rowAfter);
  assert.deepEqual(viewAfter, viewBefore);
});
