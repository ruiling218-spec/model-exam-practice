import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

import { buildPublicJobView } from '../starter/src/job_view.js';
import {
  cleanupRuntimeDir,
  createTempRuntimeDir,
  enqueueJob,
  fetchHealth,
  fetchJob,
  startNodeProcess,
  stopProcess,
  waitForApi,
  waitForJobStatus,
  pickPort,
} from '../starter/src/test_harness.js';

test('prefers durable completed job state over a stale queue entry in public job view', () => {
  const job = {
    jobId: 'job-1',
    status: 'completed',
    attempts: 1,
    result: { normalizedTask: 'DONE', checksum: 123 },
    lastError: null,
    updatedAtIso: '2026-04-26T00:00:00.000Z',
  };
  const staleQueueEntry = {
    id: 'entry-job-1',
    jobId: 'job-1',
    status: 'queued',
  };

  const view = buildPublicJobView(job, staleQueueEntry);
  assert.equal(view.status, 'completed');
});

test('drains the queue and keeps health consistent after a worker restart', async () => {
  const runtimeDir = await createTempRuntimeDir();
  const port = pickPort();
  const api = startNodeProcess('src/start_api.js', {
    APP_DATA_DIR: runtimeDir,
    API_PORT: String(port),
  });
  let worker = startNodeProcess('src/start_worker.js', {
    APP_DATA_DIR: runtimeDir,
    API_PORT: String(port),
    WORKER_POLL_MS: '80',
  });

  try {
    await waitForApi(port);

    const created = await enqueueJob(port, 'restart handoff audit');
    await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');

    await stopProcess(worker);

    worker = startNodeProcess('src/start_worker.js', {
      APP_DATA_DIR: runtimeDir,
      API_PORT: String(port),
      WORKER_POLL_MS: '80',
    });

    await waitForApi(port);
    const job = await fetchJob(port, created.jobId);
    const health = await fetchHealth(port);

    assert.equal(job.status, 'completed');
    assert.equal(job.attempts, 1);
    assert.equal(health.queued, 0);
  } finally {
    await stopProcess(worker);
    await stopProcess(api);
    await cleanupRuntimeDir(runtimeDir);
  }
});
