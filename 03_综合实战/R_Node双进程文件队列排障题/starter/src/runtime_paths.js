import { resolve } from 'node:path';

export function resolveRuntimePaths(role = 'api') {
  const dataDir = resolve(process.cwd(), process.env.APP_DATA_DIR ?? 'runtime');

  return {
    dataDir,
    queueFile: resolve(
      dataDir,
      process.env.QUEUE_FILE ?? 'queue.json',
    ),
    jobsFile: resolve(dataDir, process.env.JOBS_FILE ?? 'jobs.json'),
    workerStateFile: resolve(dataDir, process.env.WORKER_STATE_FILE ?? 'worker_state.json'),
    apiLogFile: resolve(dataDir, 'logs', 'api.ndjson'),
    workerLogFile: resolve(dataDir, 'logs', 'worker.ndjson'),
  };
}

export function resolveApiPort() {
  return Number(process.env.API_PORT ?? '4310');
}

export function resolveWorkerPollMs() {
  return Number(process.env.WORKER_POLL_MS ?? '250');
}
