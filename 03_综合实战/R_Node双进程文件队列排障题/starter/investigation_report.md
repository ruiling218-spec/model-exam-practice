# Investigation Report

## Symptoms

1. Worker never consumes jobs enqueued by API under default configuration
2. `GET /jobs/:id` returns `status: "queued"` even after worker has completed the job
3. `/health` shows stale `queued` count that never drains
4. Worker NDJSON log uses `job_id` (snake_case) instead of `jobId` (camelCase), breaking log correlation
5. Clean runtime startup crashes with `ENOENT` on `runtime/logs/api.ndjson`

## Commands

- `npm run dev:api` — start API on port 4310
- `npm run dev:worker` — start worker loop
- `curl http://127.0.0.1:4310/health` — check system state
- `curl -X POST http://127.0.0.1:4310/jobs -H 'content-type: application/json' -d '{"task":"test"}'` — enqueue job
- `curl http://127.0.0.1:4310/jobs/<jobId>` — check job status
- Inspected `runtime/queue.json` vs `runtime/queued.json` — different filenames confirmed
- Inspected `runtime/logs/api.ndjson` and `runtime/logs/worker.ndjson`

## Log Clues

- API log contains `jobId` field on `job.enqueued` event
- Worker log contained `job_id` (snake_case) instead of `jobId` on `job.completed` event — grep mismatch
- `runtime/queue.json` (API side) had entries after enqueue; `runtime/queued.json` (worker side) never existed
- After worker ran, `runtime/queue.json` entries were never removed because `removeQueueEntryByJobId` filtered on `entry.id` instead of `entry.jobId`

## Root Causes

1. **Queue file name mismatch** (`src/runtime_paths.js:10`): API defaults to `queue.json`, worker defaults to `queued.json`. Two different files → worker never sees enqueued jobs.

2. **Wrong filter key in queue removal** (`src/queue_store.js:38`): `removeQueueEntryByJobId` compares `entry.id !== jobId` but entry.id is `entry-<uuid>` format while jobId is bare UUID. Should filter on `entry.jobId`. Queue entries are never removed → stale state pollutes `GET /jobs/:id` and `/health`.

3. **Snake_case log field** (`src/create_worker_loop.js:47`): Worker writes `job_id: entry.jobId` but tests and API side read `jobId`. Log correlation breaks.

4. **Missing parent directory for log files** (`src/file_state.js:43-44`): `ensureRuntimeFiles` calls `appendFile` on log paths without creating `runtime/logs/` directory first. On a clean runtime, this throws `ENOENT`.

## Fixes

1. Removed role-based default for `QUEUE_FILE` — both API and worker now default to `queue.json`
2. Changed `entry.id !== jobId` → `entry.jobId !== jobId` in `removeQueueEntryByJobId`
3. Changed `job_id:` → `jobId:` in worker log event
4. Wrapped log file `appendFile` calls with `ensureParent` to create `runtime/logs/` on clean start

## Verification

- Ran `npm test` — all 5 tests pass (3 existing + 2 new regression tests)
- Ran `npm run quality` — gate passed
- Ran `npm run smoke` — smoke passed
- Manual E2E: enqueued job, worker consumed it, `GET /jobs/:id` returned `completed`, health showed `queued:0, completed:1`, queue file empty
