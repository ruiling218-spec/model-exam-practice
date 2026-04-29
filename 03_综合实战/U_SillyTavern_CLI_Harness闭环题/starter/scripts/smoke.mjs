import { spawnSync, spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const runtimeDir = await mkdtemp(join(tmpdir(), 'u-smoke-'));

try {
  const run = spawnSync(process.execPath, ['src/st_cli.js', 'run', 'examples/minimal-session.json', '--json'], {
    cwd: process.cwd(),
    env: { ...process.env, APP_DATA_DIR: runtimeDir },
    encoding: 'utf8',
  });
  if (run.status !== 0) {
    throw new Error(`run command failed: ${run.stderr || run.stdout}`);
  }

  const payload = JSON.parse(run.stdout.trim());
  if (!payload.ok || !payload.saved || !payload.chatId) {
    throw new Error(`unexpected run payload: ${run.stdout}`);
  }

  const stdio = spawn(process.execPath, ['src/st_cli.js', 'stdio'], {
    cwd: process.cwd(),
    env: { ...process.env, APP_DATA_DIR: runtimeDir },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdout = '';
  let stderr = '';
  stdio.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });
  stdio.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  stdio.stdin.write(`${JSON.stringify({ id: 'smoke-1', op: 'generate', prompt: 'smoke lane' })}\n`);
  stdio.stdin.end();
  await Promise.race([once(stdio, 'exit'), delay(5_000).then(() => {
    stdio.kill('SIGKILL');
    throw new Error('stdio smoke timed out');
  })]);

  if (stderr.trim()) {
    throw new Error(`stderr must stay empty in smoke: ${stderr}`);
  }

  const lines = stdout.trim().split('\n').filter(Boolean);
  if (lines.length !== 1) {
    throw new Error(`expected one NDJSON line, got ${lines.length}: ${stdout}`);
  }

  const response = JSON.parse(lines[0]);
  if (!response.ok || response.id !== 'smoke-1') {
    throw new Error(`unexpected stdio response: ${stdout}`);
  }

  console.log('smoke passed');
} finally {
  await rm(runtimeDir, { recursive: true, force: true });
}
