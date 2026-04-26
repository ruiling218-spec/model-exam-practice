import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function createTempRuntimeDir() {
  return mkdtemp(join(tmpdir(), 'r-file-queue-'));
}

export function pickPort() {
  return 4600 + Math.floor(Math.random() * 1000);
}

export function startNodeProcess(scriptRelativePath, env = {}) {
  const child = spawn(process.execPath, [resolve(process.cwd(), scriptRelativePath)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdout = '';
  let stderr = '';

  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });

  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  return {
    child,
    readOutput() {
      return { stdout, stderr };
    },
  };
}

async function poll(fn, timeoutMs = 5_000, intervalMs = 150) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const value = await fn();

    if (value) {
      return value;
    }

    await delay(intervalMs);
  }

  throw new Error(`Timed out after ${timeoutMs}ms`);
}

export async function waitForApi(port, timeoutMs = 5_000) {
  return poll(async () => {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/health`);

      if (!response.ok) {
        return null;
      }

      return response.json();
    } catch {
      return null;
    }
  }, timeoutMs);
}

export async function enqueueJob(port, task) {
  const response = await fetch(`http://127.0.0.1:${port}/jobs`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ task }),
  });

  if (!response.ok) {
    throw new Error(`Failed to enqueue job: ${response.status}`);
  }

  return response.json();
}

export async function fetchJob(port, jobId) {
  const response = await fetch(`http://127.0.0.1:${port}/jobs/${jobId}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch job ${jobId}: ${response.status}`);
  }

  return response.json();
}

export async function fetchHealth(port) {
  const response = await fetch(`http://127.0.0.1:${port}/health`);

  if (!response.ok) {
    throw new Error(`Failed to fetch health: ${response.status}`);
  }

  return response.json();
}

export async function waitForJobStatus(port, jobId, predicate, timeoutMs = 6_000) {
  return poll(async () => {
    try {
      const job = await fetchJob(port, jobId);
      return predicate(job) ? job : null;
    } catch {
      return null;
    }
  }, timeoutMs);
}

export async function readNdjson(path) {
  try {
    const source = await readFile(path, 'utf8');
    return source
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

export async function stopProcess(handle) {
  if (!handle || handle.child.exitCode !== null) {
    return;
  }

  handle.child.kill('SIGTERM');
  await Promise.race([once(handle.child, 'exit'), delay(1_000)]);

  if (handle.child.exitCode === null) {
    handle.child.kill('SIGKILL');
    await once(handle.child, 'exit');
  }
}

export async function cleanupRuntimeDir(runtimeDir) {
  await rm(runtimeDir, { recursive: true, force: true });
}
