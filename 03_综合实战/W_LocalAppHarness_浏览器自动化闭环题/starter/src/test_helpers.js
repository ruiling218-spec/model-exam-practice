import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function createTempDir(prefix = 'local-app-harness-') {
  return mkdtemp(join(tmpdir(), prefix));
}

export async function cleanupDir(path) {
  await rm(path, { recursive: true, force: true });
}

export function startNodeProcess(args, options = {}) {
  const child = spawn(process.execPath, args, {
    cwd: options.cwd ?? process.cwd(),
    env: { ...process.env, ...(options.env ?? {}) },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk.toString(); });
  child.stderr.on('data', chunk => { stderr += chunk.toString(); });

  return {
    child,
    readOutput: () => ({ stdout, stderr }),
  };
}

export async function stopProcess(proc) {
  if (!proc?.child || proc.child.exitCode !== null) return;
  proc.child.kill('SIGTERM');
  await Promise.race([
    new Promise(resolve => proc.child.once('exit', resolve)),
    delay(1000).then(() => {
      if (proc.child.exitCode === null) proc.child.kill('SIGKILL');
    }),
  ]);
}

export async function runCli(args, options = {}) {
  const proc = startNodeProcess(['src/harness_cli.js', ...args], options);
  const exitCode = await Promise.race([
    new Promise(resolve => proc.child.once('exit', code => resolve(code ?? 0))),
    delay(options.timeoutMs ?? 20_000).then(() => {
      proc.child.kill('SIGKILL');
      return 124;
    }),
  ]);
  return { exitCode, ...proc.readOutput() };
}
