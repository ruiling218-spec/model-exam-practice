import { appendNdjson, readJsonFile } from './file_state.js';

export async function logApiEvent(paths, event, fields = {}) {
  await appendNdjson(paths.apiLogFile, {
    recordedAtIso: new Date().toISOString(),
    role: 'api',
    event,
    ...fields,
  });
}

export async function logWorkerEvent(paths, event, fields = {}) {
  await appendNdjson(paths.workerLogFile, {
    recordedAtIso: new Date().toISOString(),
    role: 'worker',
    event,
    ...fields,
  });
}

export async function readNdjsonLog(path) {
  const source = await readJsonFile(path, []);
  return source;
}
