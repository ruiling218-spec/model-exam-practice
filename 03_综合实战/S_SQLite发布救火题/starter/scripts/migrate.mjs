import { openDatabase, setMeta } from '../src/db.js';
import { resolveRuntimePaths } from '../src/runtime_paths.js';

const paths = resolveRuntimePaths();
const db = openDatabase(paths.dbFile);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_orders_status_created_at
  ON orders(status, created_at_iso);
`);

db.prepare(`
  UPDATE orders
  SET region = CASE legacy_lane
    WHEN 'north-hub' THEN 'north'
    WHEN 'south-hub' THEN 'south'
    WHEN 'remote-hub' THEN 'remote'
    ELSE region
  END
  WHERE region IS NULL
`).run();

db.prepare(`
  UPDATE orders
  SET dispatch_mode = CASE legacy_service_level
    WHEN 'drone' THEN 'express'
    WHEN 'locker' THEN 'pickup'
    WHEN 'truck' THEN 'ground'
    ELSE dispatch_mode
  END
  WHERE dispatch_mode IS NULL
`).run();

setMeta(db, 'schema_version', '2');
db.close();

console.log('migration complete');
