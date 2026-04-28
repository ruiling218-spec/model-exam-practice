import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

async function ensureParent(path) {
  await mkdir(dirname(path), { recursive: true });
}

export async function readJsonFile(path, fallbackValue) {
  await ensureParent(path);

  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      await writeJsonFile(path, fallbackValue);
      return structuredClone(fallbackValue);
    }

    throw error;
  }
}

export async function writeJsonFile(path, value) {
  await ensureParent(path);
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2));
  await rename(tmp, path);
}

export async function appendNdjson(path, record) {
  await ensureParent(path);
  await appendFile(path, `${JSON.stringify(record)}\n`);
}

export async function ensureRuntimeFiles(paths) {
  await Promise.all([
    readJsonFile(paths.chatsFile, { chats: {} }),
    readJsonFile(paths.sessionsFile, { sessions: {} }),
    appendNdjson(paths.serviceLogFile, { type: 'runtime.ready', at: new Date().toISOString() }),
  ]);
}
