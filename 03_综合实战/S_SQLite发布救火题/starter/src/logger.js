import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

async function ensureParent(path) {
  await mkdir(dirname(path), { recursive: true });
}

export async function logServiceEvent(logFile, event, fields = {}) {
  await ensureParent(logFile);
  await appendFile(
    logFile,
    `${JSON.stringify({
      recordedAtIso: new Date().toISOString(),
      event,
      ...fields,
    })}\n`,
  );
}
