import { resolve } from 'node:path';

export function resolveRuntimePaths() {
  const dataDir = resolve(process.cwd(), process.env.APP_DATA_DIR ?? 'runtime');

  return {
    dataDir,
    chatsFile: resolve(dataDir, 'chats.json'),
    sessionsFile: resolve(dataDir, 'sessions.json'),
    serviceLogFile: resolve(dataDir, 'logs', 'service.ndjson'),
  };
}
