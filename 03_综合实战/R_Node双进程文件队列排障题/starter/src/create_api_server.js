import { createServer } from 'node:http';

import { ensureRuntimeFiles, withFileLock } from './file_state.js';
import { createQueuedJob, listJobs, readJob } from './job_store.js';
import { buildHealthView, buildPublicJobView } from './job_view.js';
import { logApiEvent } from './logger.js';
import { findQueueEntry, readQueueEntries, enqueueJob } from './queue_store.js';
import { resolveApiPort, resolveRuntimePaths } from './runtime_paths.js';
import { readWorkerState } from './worker_state.js';

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

export async function createApiServer() {
  const paths = resolveRuntimePaths('api');
  const port = resolveApiPort();

  await ensureRuntimeFiles(paths);
  await logApiEvent(paths, 'api.started', { queueFile: paths.queueFile, jobsFile: paths.jobsFile });

  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? '127.0.0.1'}`);

      if (request.method === 'GET' && url.pathname === '/health') {
        const [queueEntries, jobs, workerState] = await Promise.all([
          readQueueEntries(paths),
          listJobs(paths),
          readWorkerState(paths),
        ]);

        return sendJson(response, 200, buildHealthView(queueEntries, jobs, workerState));
      }

      if (request.method === 'POST' && url.pathname === '/jobs') {
        const body = await readJsonBody(request);

        if (typeof body.task !== 'string' || body.task.trim() === '') {
          return sendJson(response, 400, { error: 'task must be a non-empty string' });
        }

        const job = await withFileLock(async () => {
          const created = await createQueuedJob(paths, { task: body.task });
          await enqueueJob(paths, created.jobId);
          return created;
        });
        await logApiEvent(paths, 'job.enqueued', {
          jobId: job.jobId,
          task: body.task,
          queueFile: paths.queueFile,
        });

        return sendJson(response, 202, {
          jobId: job.jobId,
          status: job.status,
        });
      }

      if (request.method === 'GET' && url.pathname.startsWith('/jobs/')) {
        const jobId = decodeURIComponent(url.pathname.slice('/jobs/'.length));
        const [job, queueEntry] = await Promise.all([readJob(paths, jobId), findQueueEntry(paths, jobId)]);

        if (!job) {
          return sendJson(response, 404, { error: 'job not found' });
        }

        return sendJson(response, 200, buildPublicJobView(job, queueEntry));
      }

      sendJson(response, 404, { error: 'not found' });
    } catch (error) {
      await logApiEvent(paths, 'api.error', {
        message: error instanceof Error ? error.message : String(error),
      });
      sendJson(response, 500, { error: 'internal error' });
    }
  });

  return {
    paths,
    port,
    start() {
      return new Promise((resolve) => {
        server.listen(port, '127.0.0.1', () => resolve({ port, paths }));
      });
    },
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
    },
  };
}
