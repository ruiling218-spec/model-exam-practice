import { resolve } from 'node:path';

export function resolveRuntimePaths() {
  const dataDir = resolve(process.cwd(), process.env.APP_DATA_DIR ?? 'runtime');

  return {
    dataDir,
    dbFile: resolve(dataDir, 'orders.db'),
    logFile: resolve(dataDir, 'logs', 'service.ndjson'),
  };
}

export function resolveServicePort() {
  return Number(process.env.API_PORT ?? '4325');
}
