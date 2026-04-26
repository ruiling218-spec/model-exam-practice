import { readJsonFile, writeJsonFile } from './file_state.js';

async function readQueueState(paths) {
  return readJsonFile(paths.queueFile, { entries: [] });
}

async function writeQueueState(paths, state) {
  await writeJsonFile(paths.queueFile, state);
}

export async function enqueueJob(paths, jobId) {
  const state = await readQueueState(paths);

  state.entries.push({
    id: `entry-${jobId}`,
    jobId,
    status: 'queued',
    enqueuedAtIso: new Date().toISOString(),
  });

  await writeQueueState(paths, state);
  return state.entries.at(-1);
}

export async function readQueueEntries(paths) {
  const state = await readQueueState(paths);
  return state.entries;
}

export async function findQueueEntry(paths, jobId) {
  const entries = await readQueueEntries(paths);
  return entries.find((entry) => entry.jobId === jobId) ?? null;
}

export async function removeQueueEntryByJobId(paths, jobId) {
  const state = await readQueueState(paths);
  state.entries = state.entries.filter((entry) => entry.jobId !== jobId);
  await writeQueueState(paths, state);
}
