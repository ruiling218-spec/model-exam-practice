export function buildPublicJobView(jobRecord, queueEntry) {
  if (!jobRecord) {
    return null;
  }

  return {
    jobId: jobRecord.jobId,
    status: queueEntry ? queueEntry.status : jobRecord.status,
    attempts: jobRecord.attempts,
    result: jobRecord.result,
    lastError: jobRecord.lastError,
    updatedAtIso: jobRecord.updatedAtIso,
  };
}

export function buildHealthView(queueEntries, jobs, workerState) {
  const completed = jobs.filter((job) => job.status === 'completed').length;
  const processing = queueEntries.filter((entry) => entry.status === 'processing').length;
  const queued = queueEntries.filter((entry) => entry.status === 'queued').length;
  const lastWorkerHeartbeatAgeMs = workerState.lastHeartbeatAt
    ? Date.now() - Date.parse(workerState.lastHeartbeatAt)
    : null;

  return {
    ok: lastWorkerHeartbeatAgeMs !== null && lastWorkerHeartbeatAgeMs < 5_000,
    queued,
    processing,
    completed,
    lastWorkerHeartbeatAgeMs,
    lastJobId: workerState.lastJobId ?? null,
  };
}
