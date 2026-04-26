import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

async function ensureParent(path) {
  await mkdir(dirname(path), { recursive: true });
}

export async function readJsonFile(path, fallbackValue) {
  await ensureParent(path);

  try {
    const source = await readFile(path, 'utf8');
    return JSON.parse(source);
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
  await writeFile(path, JSON.stringify(value, null, 2));
}

export async function appendNdjson(path, record) {
  await ensureParent(path);
  await appendFile(path, `${JSON.stringify(record)}\n`);
}

// Simple in-process mutex for serializing file read-modify-write operations.
// Guards against concurrent HTTP requests racing on the same queue / jobs files.
let _lockChain = Promise.resolve();

function withFileLock(fn) {
  const prev = _lockChain;
  let release;
  _lockChain = new Promise((resolve) => {
    release = resolve;
  });
  return prev.then(() =>
    Promise.resolve(fn()).finally(() => release()),
  );
}

export { withFileLock };

export async function ensureRuntimeFiles(paths) {
  await Promise.all([
    readJsonFile(paths.jobsFile, { jobs: {} }),
    readJsonFile(paths.queueFile, { entries: [] }),
    readJsonFile(paths.workerStateFile, {
      lastHeartbeatAt: null,
      lastJobId: null,
      lastEvent: 'boot',
    }),
    ensureParent(paths.apiLogFile).then(() => appendFile(paths.apiLogFile, '')),
    ensureParent(paths.workerLogFile).then(() => appendFile(paths.workerLogFile, '')),
  ]);
}
