import { randomUUID } from 'node:crypto';

import { readJsonFile, writeJsonFile } from './file_state.js';

async function readJobsState(paths) {
  return readJsonFile(paths.jobsFile, { jobs: {} });
}

async function writeJobsState(paths, state) {
  await writeJsonFile(paths.jobsFile, state);
}

export async function createQueuedJob(paths, payload) {
  const state = await readJobsState(paths);
  const jobId = randomUUID();
  const now = new Date().toISOString();

  state.jobs[jobId] = {
    jobId,
    status: 'queued',
    payload,
    attempts: 0,
    result: null,
    lastError: null,
    createdAtIso: now,
    updatedAtIso: now,
  };

  await writeJobsState(paths, state);
  return state.jobs[jobId];
}

export async function readJob(paths, jobId) {
  const state = await readJobsState(paths);
  return state.jobs[jobId] ?? null;
}

export async function updateJob(paths, jobId, updater) {
  const state = await readJobsState(paths);
  const current = state.jobs[jobId];

  if (!current) {
    return null;
  }

  state.jobs[jobId] = updater(current);
  await writeJobsState(paths, state);
  return state.jobs[jobId];
}

export async function listJobs(paths) {
  const state = await readJobsState(paths);
  return Object.values(state.jobs);
}
