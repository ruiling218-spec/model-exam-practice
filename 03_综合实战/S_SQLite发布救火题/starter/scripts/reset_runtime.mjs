import { mkdir, rm } from 'node:fs/promises';
import { dirname } from 'node:path';

import { recreateDatabase, setMeta } from '../src/db.js';
import { resolveRuntimePaths } from '../src/runtime_paths.js';

const paths = resolveRuntimePaths();

await rm(paths.dataDir, { recursive: true, force: true });
await mkdir(paths.dataDir, { recursive: true });
await mkdir(dirname(paths.logFile), { recursive: true });

const db = await recreateDatabase(paths.dbFile);

db.exec(`
  CREATE TABLE meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    status TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    created_at_iso TEXT NOT NULL,
    legacy_lane TEXT NOT NULL,
    legacy_service_level TEXT NOT NULL,
    region TEXT,
    dispatch_mode TEXT
  );
`);

setMeta(db, 'schema_version', '1');
setMeta(db, 'release_name', 'region-dispatch-rollout');

const insert = db.prepare(`
  INSERT INTO orders (
    id,
    customer_name,
    status,
    total_cents,
    created_at_iso,
    legacy_lane,
    legacy_service_level,
    region,
    dispatch_mode
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const order of [
  ['ord_100', 'North Crane Co', 'pending', 1800, '2026-04-01T08:00:00.000Z', 'north-hub', 'truck', null, null],
  ['ord_101', 'South Fiber Ltd', 'completed', 2400, '2026-04-02T08:00:00.000Z', 'south-hub', 'drone', 'south', 'express'],
  ['ord_102', 'Remote Lockers Inc', 'pending', 1500, '2026-04-03T08:00:00.000Z', 'remote-hub', 'locker', null, null],
  ['ord_103', 'North Rails LLC', 'cancelled', 2200, '2026-04-04T08:00:00.000Z', 'north-hub', 'truck', 'north', null],
  ['ord_104', 'South Pickup Point', 'completed', 1600, '2026-04-05T08:00:00.000Z', 'south-hub', 'locker', null, 'pickup'],
  ['ord_105', 'Remote Drone Ops', 'pending', 3100, '2026-04-06T08:00:00.000Z', 'remote-hub', 'drone', 'remote', null],
]) {
  insert.run(...order);
}

db.close();
console.log(`runtime reset at ${paths.dbFile}`);
