import { mkdir, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(dbFile) {
  return new DatabaseSync(dbFile);
}

export async function recreateDatabase(dbFile) {
  await mkdir(dirname(dbFile), { recursive: true });
  await rm(dbFile, { force: true });
  return openDatabase(dbFile);
}

export function getMeta(db, key) {
  const row = db.prepare('SELECT value FROM meta WHERE key = ?').get(key);
  return row?.value ?? null;
}

export function setMeta(db, key, value) {
  db.prepare(
    `INSERT INTO meta (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, String(value));
}

export function countDirtyOrders(db) {
  const row = db.prepare(
    `SELECT COUNT(*) AS count
     FROM orders
     WHERE region IS NULL OR dispatch_mode IS NULL`
  ).get();

  return row.count;
}

export function listOrderRows(db) {
  return db.prepare(
    `SELECT
      id,
      customer_name,
      status,
      total_cents,
      created_at_iso,
      legacy_lane,
      legacy_service_level,
      region,
      dispatch_mode
     FROM orders
     ORDER BY id ASC`
  ).all();
}

export function getOrderRow(db, orderId) {
  return db.prepare(
    `SELECT
      id,
      customer_name,
      status,
      total_cents,
      created_at_iso,
      legacy_lane,
      legacy_service_level,
      region,
      dispatch_mode
     FROM orders
     WHERE id = ?`
  ).get(orderId) ?? null;
}
