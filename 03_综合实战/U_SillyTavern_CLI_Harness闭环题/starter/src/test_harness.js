import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function createTempRuntimeDir() {
  return mkdtemp(join(tmpdir(), 'u-st-cli-'));
}

export async function cleanupRuntimeDir(path) {
  await rm(path, { recursive: true, force: true });
}

export function startNodeProcess(args, env = {}) {
  const child = spawn(process.execPath, args, {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    stdio: ['pipe', 'pipe', 'pipe'],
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

export async function stopProcess(proc) {
  if (!proc?.child || proc.child.exitCode !== null) {
    return;
  }

  proc.child.kill('SIGTERM');
  await Promise.race([
    once(proc.child, 'exit'),
    delay(1_500).then(() => {
      proc.child.kill('SIGKILL');
    }),
  ]);
}

export async function waitForLine(proc, predicate, timeoutMs = 5_000) {
  const startedAt = Date.now();
  let seen = '';

  while (Date.now() - startedAt < timeoutMs) {
    seen = proc.readOutput().stdout;
    for (const line of seen.split('\n').filter(Boolean)) {
      try {
        const data = JSON.parse(line);
        if (predicate(data)) {
          return data;
        }
      } catch {
        // keep polling
      }
    }
    await delay(100);
  }

  throw new Error(`timed out waiting for line; stdout=${seen}`);
}

export async function runCli(args, env = {}) {
  const child = spawn(process.execPath, ['src/st_cli.js', ...args], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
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
  const [exit] = await once(child, 'exit');
  return { exitCode: exit, stdout, stderr };
}
