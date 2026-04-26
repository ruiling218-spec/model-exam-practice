import { resolve } from 'node:path';

import {
  cleanupRuntimeDir,
  createTempRuntimeDir,
  enqueueJob,
  fetchHealth,
  readNdjson,
  startNodeProcess,
  stopProcess,
  waitForApi,
  waitForJobStatus,
  pickPort,
} from '../src/test_harness.js';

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
  const created = await enqueueJob(port, 'smoke reconcile lane');
  const job = await waitForJobStatus(port, created.jobId, (candidate) => candidate.status === 'completed');
  const health = await fetchHealth(port);
  const apiLogs = await readNdjson(resolve(runtimeDir, 'logs', 'api.ndjson'));
  const workerLogs = await readNdjson(resolve(runtimeDir, 'logs', 'worker.ndjson'));

  if (health.queued !== 0) {
    throw new Error(`expected queue to drain, got queued=${health.queued}`);
  }

  if (!health.ok) {
    throw new Error(`expected health.ok=true, got ${JSON.stringify(health)}`);
  }

  if (!apiLogs.some((entry) => entry.event === 'job.enqueued' && entry.jobId === created.jobId)) {
    throw new Error('api log did not preserve jobId');
  }

  if (!workerLogs.some((entry) => entry.event === 'job.completed' && entry.jobId === created.jobId)) {
    throw new Error('worker log did not preserve jobId');
  }

  if (job.result.normalizedTask !== 'SMOKE RECONCILE LANE') {
    throw new Error(`unexpected job result: ${JSON.stringify(job)}`);
  }
} finally {
  await stopProcess(worker);
  await stopProcess(api);
  await cleanupRuntimeDir(runtimeDir);
}

console.log('smoke passed');
