import { openDatabase } from '../src/db.js';
import { resolveRuntimePaths } from '../src/runtime_paths.js';

const paths = resolveRuntimePaths();
const db = openDatabase(paths.dbFile);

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

db.close();
console.log('repair complete');
