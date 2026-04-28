import { appendNdjson } from './file_state.js';

export async function logService(paths, event, data = {}) {
  await appendNdjson(paths.serviceLogFile, {
    at: new Date().toISOString(),
    event,
    ...data,
  });
}
