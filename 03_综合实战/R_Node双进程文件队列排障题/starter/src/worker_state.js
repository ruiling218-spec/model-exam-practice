import { readJsonFile, writeJsonFile } from './file_state.js';

export async function readWorkerState(paths) {
  return readJsonFile(paths.workerStateFile, {
    lastHeartbeatAt: null,
    lastJobId: null,
    lastEvent: 'boot',
  });
}

export async function writeWorkerHeartbeat(paths, patch = {}) {
  const current = await readWorkerState(paths);
  await writeJsonFile(paths.workerStateFile, {
    ...current,
    ...patch,
    lastHeartbeatAt: new Date().toISOString(),
  });
}
