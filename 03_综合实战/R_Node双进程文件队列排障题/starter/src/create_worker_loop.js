import { ensureRuntimeFiles } from './file_state.js';
import { readJob, updateJob } from './job_store.js';
import { logWorkerEvent } from './logger.js';
import { buildJobResult } from './process_job.js';
import { readQueueEntries, removeQueueEntryByJobId } from './queue_store.js';
import { resolveRuntimePaths, resolveWorkerPollMs } from './runtime_paths.js';
import { writeWorkerHeartbeat } from './worker_state.js';

export async function processNextQueuedJob(paths) {
  await writeWorkerHeartbeat(paths, { lastEvent: 'poll' });

  const queueEntries = await readQueueEntries(paths);
  const entry = queueEntries.find((candidate) => candidate.status === 'queued') ?? null;

  if (!entry) {
    return false;
  }

  const job = await readJob(paths, entry.jobId);

  if (!job) {
    await logWorkerEvent(paths, 'worker.orphaned-entry', { jobId: entry.jobId });
    return false;
  }

  if (job.status === 'completed') {
    await logWorkerEvent(paths, 'worker.completed-job-left-in-queue', { jobId: entry.jobId });
    return false;
  }

  const attempts = job.attempts + 1;
  const result = buildJobResult(job.payload);
  await updateJob(paths, entry.jobId, (current) => ({
    ...current,
    status: 'completed',
    attempts,
    result,
    lastError: null,
    updatedAtIso: new Date().toISOString(),
  }));
  await removeQueueEntryByJobId(paths, entry.jobId);
  await writeWorkerHeartbeat(paths, {
    lastEvent: 'job.completed',
    lastJobId: entry.jobId,
  });
  await logWorkerEvent(paths, 'job.completed', {
    jobId: entry.jobId,
    attempts,
    checksum: result.checksum,
  });

  return true;
}

export async function createWorkerLoop() {
  const paths = resolveRuntimePaths('worker');
  const pollMs = resolveWorkerPollMs();

  await ensureRuntimeFiles(paths);
  await writeWorkerHeartbeat(paths, { lastEvent: 'worker.started' });
  await logWorkerEvent(paths, 'worker.started', {
    queueFile: paths.queueFile,
    pollMs,
  });

  let timer = null;
  let stopped = false;

  const tick = async () => {
    if (stopped) {
      return;
    }

    try {
      await processNextQueuedJob(paths);
    } catch (error) {
      await logWorkerEvent(paths, 'worker.error', {
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };

  return {
    paths,
    pollMs,
    start() {
      timer = setInterval(() => {
        void tick();
      }, pollMs);
      void tick();
    },
    async stop() {
      stopped = true;

      if (timer) {
        clearInterval(timer);
      }

      await writeWorkerHeartbeat(paths, { lastEvent: 'worker.stopped' });
      await logWorkerEvent(paths, 'worker.stopped');
    },
  };
}
