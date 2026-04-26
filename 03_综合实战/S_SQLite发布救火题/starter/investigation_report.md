# Investigation Report

## Symptoms

1. `GET /orders/ord_102` returns `region: "unknown"` instead of `"remote"`
2. `GET /summary` shows incorrect `byRegion` counts (ord_102 not counted under any region)
3. `GET /health` reports `dirtyOrders: 1` after full migrate+repair pipeline
4. Migration only partially backfills region and dispatch_mode
5. Repair script uses wrong dispatch_mode mapping (`locker` → `ground` instead of `pickup`)

## Commands

```
npm run reset          # Recreate DB with seed data
npm run migrate        # Apply schema migration + partial backfill
npm run repair         # Repair/backfill remaining dirty rows
sqlite3 runtime/orders.db 'SELECT id, legacy_lane, legacy_service_level, region, dispatch_mode FROM orders ORDER BY id'
sqlite3 runtime/orders.db 'SELECT COUNT(*) FROM orders WHERE region IS NULL OR dispatch_mode IS NULL'
npm run dev            # Start service on port 4325
curl http://127.0.0.1:4325/health
curl http://127.0.0.1:4325/orders/ord_102
curl http://127.0.0.1:4325/orders
curl http://127.0.0.1:4325/summary
cat runtime/logs/service.ndjson
```

## SQLite Clues

After `reset + migrate + repair` (before fix):

```
ord_100|north-hub|truck|north|ground    ← dispatch_mode backfilled (truck→ground)
ord_101|south-hub|drone|south|express    ← already had values in seed
ord_102|remote-hub|locker||ground        ← region STILL NULL (remote-hub not handled)
ord_103|north-hub|truck|north|ground    ← dispatch_mode backfilled, region already set
ord_104|south-hub|locker|south|pickup    ← already had values in seed
ord_105|remote-hub|drone|remote|express  ← dispatch_mode backfilled, region already set
```

- `ord_102` has `region = NULL` → `remote-hub` not in repair backfill CASE
- 1 dirty order remains after pipeline
- `locker` mapped to `ground` by repair, but `ord_104` seed data uses `pickup` → mapping inconsistency

## Root Causes

1. **Incomplete region backfill** (`scripts/migrate.mjs` and `scripts/repair_backfill.mjs`): The CASE expression only handles `north-hub` and `south-hub`. `remote-hub` is not mapped, leaving `region = NULL`.

2. **Wrong dispatch_mode mapping in repair** (`scripts/repair_backfill.mjs`): `locker` is mapped to `ground`, but the seed data (`ord_104`) and the fallback function both use `pickup`. The migrate script also doesn't handle `locker` or `truck` at all.

3. **buildOrderView uses static defaults instead of fallbacks** (`src/query_orders.js`): `region: row.region ?? 'unknown'` and `dispatchMode: row.dispatch_mode ?? 'ground'` ignore the `fallbackRegion`/`fallbackDispatchMode` functions, so even if the fallback logic is correct, null values produce wrong results.

4. **buildSummary uses raw row values** (`src/build_summary.js`): Aggregates directly on `row.region` and `row.dispatch_mode`. Null values are silently dropped from counts, corrupting `byRegion` and `byDispatchMode`.

## Fixes

1. **Migrate & repair**: Added `remote-hub` → `remote` to region backfill; added `locker` → `pickup` and `truck` → `ground` to dispatch_mode backfill in both scripts.

2. **buildOrderView**: Changed `region` and `dispatchMode` to use fallback functions: `row.region ?? fallbackRegion(row)` and `row.dispatch_mode ?? fallbackDispatchMode(row)`.

3. **buildSummary**: Changed to use `buildOrderView(row)` for aggregation instead of raw `row.region`/`row.dispatch_mode`. This ensures NULL-safe counting even if backfill is incomplete.

## Verification

- `sqlite3` confirms 0 dirty orders after pipeline
- `curl /health` returns `ok:true, dirtyOrders:0`
- `curl /orders/ord_102` returns `region:"remote", dispatchMode:"pickup", dirty:false`
- `curl /summary` returns correct counts: `byRegion: {north:2, south:2, remote:2}`, `byDispatchMode: {ground:2, express:2, pickup:2}`
- `npm test`: 5 tests pass (3 original + 2 new regression)
- Repair idempotency verified: running repair twice produces same clean data
