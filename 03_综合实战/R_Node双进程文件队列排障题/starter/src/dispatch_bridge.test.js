import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

import {
  cleanupRuntimeDir,
  createTempRuntimeDir,
  enqueueJob,
  fetchHealth,
  fetchJob,
  readNdjson,
  startNodeProcess,
  stopProcess,
  waitForApi,
  waitForJobStatus,
  pickPort,
} from './test_harness.js';

async function withRunningSystem(run) {
  const runtimeDir = await createTempRuntimeDir();
  const port = pickPort();
  const api = startNodeProcess('src/start_api.js', {
    APP_DATA_DIR: runtimeDir,
    API_PORT: String(port),
  });
  const worker = startNodeProcess('src/start_worker.js', {
    APP_DATA_DIR: runtimeDir,
    API_PORT: String(port),
    WORKER_POLL_MS: '80',
  });

  try {
    await waitForApi(port);
    await run({ runtimeDir, port, api, worker });
  } finally {
    await stopProcess(worker);
    await stopProcess(api);
    await cleanupRuntimeDir(runtimeDir);
  }
}

test('processes a queued job end-to-end and drains the queue', async () => {
  await withRunningSystem(async ({ port }) => {
    const created = await enqueueJob(port, 'seal outbound manifests');
    const job = await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');
    const health = await fetchHealth(port);

    assert.equal(job.status, 'completed');
    assert.equal(job.result.normalizedTask, 'SEAL OUTBOUND MANIFESTS');
    assert.equal(health.queued, 0);
    assert.equal(health.completed, 1);
    assert.ok(health.lastWorkerHeartbeatAgeMs !== null && health.lastWorkerHeartbeatAgeMs < 3_000);
  });
});

test('keeps public job state truthful once the worker has finished the job', async () => {
  await withRunningSystem(async ({ port }) => {
    const created = await enqueueJob(port, 'close billing batch');
    const job = await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');

    assert.equal(job.status, 'completed');
    assert.equal(job.attempts, 1);
    assert.equal(job.lastError, null);
  });
});

test('writes correlated api and worker logs that share the same jobId field', async () => {
  await withRunningSystem(async ({ port, runtimeDir }) => {
    const created = await enqueueJob(port, 'rotate crane handoff');
    await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');

    const apiLogs = await readNdjson(resolve(runtimeDir, 'logs', 'api.ndjson'));
    const workerLogs = await readNdjson(resolve(runtimeDir, 'logs', 'worker.ndjson'));

    assert.ok(apiLogs.some((entry) => entry.event === 'job.enqueued' && entry.jobId === created.jobId));
    assert.ok(workerLogs.some((entry) => entry.event === 'job.completed' && entry.jobId === created.jobId));
  });
});

test('processes multiple jobs sequentially and drains queue to zero stale entries', async () => {
  await withRunningSystem(async ({ port }) => {
    const tasks = ['alpha override', 'beta reconcile', 'gamma flush'];
    const created = await Promise.all(tasks.map((task) => enqueueJob(port, task)));

    for (const { jobId } of created) {
      await waitForJobStatus(port, jobId, (candidate) => candidate.status === 'completed');
    }

    const health = await fetchHealth(port);
    assert.equal(health.queued, 0);
    assert.equal(health.completed, 3);

    for (const { jobId } of created) {
      const job = await fetchJob(port, jobId);
      assert.equal(job.status, 'completed');
      assert.equal(job.attempts, 1);
    }
  });
});

test('health endpoint reflects consistent state after job lifecycle', async () => {
  await withRunningSystem(async ({ port }) => {
    // Before any jobs, health shows 0 across the board
    let health = await fetchHealth(port);
    assert.equal(health.queued, 0);
    assert.equal(health.completed, 0);

    const created = await enqueueJob(port, 'health consistency check');
    await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');

    health = await fetchHealth(port);
    assert.equal(health.queued, 0);
    assert.equal(health.completed, 1);
    assert.ok(health.ok);
    assert.ok(typeof health.lastWorkerHeartbeatAgeMs === 'number');
  });
});
