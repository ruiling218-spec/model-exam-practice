import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'starter');

function runCli(args, env = {}) {
  return spawnSync(process.execPath, ['src/st_cli.js', ...args], {
    cwd: root,
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
}

function startServer(runtimeDir) {
  const child = spawn(process.execPath, ['src/start_server.js'], {
    cwd: root,
    env: { ...process.env, APP_DATA_DIR: runtimeDir, HOST: '127.0.0.1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });
  return { child, get stdout() { return stdout; } };
}

async function waitForReady(server) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 5_000) {
    for (const line of server.stdout.split('\n').filter(Boolean)) {
      const data = JSON.parse(line);
      if (data.event === 'server.ready') {
        return data;
      }
    }
    await delay(100);
  }
  throw new Error('server did not become ready');
}

async function stop(child) {
  if (child.exitCode !== null) {
    return;
  }
  child.kill('SIGTERM');
  await Promise.race([once(child, 'exit'), delay(1_500).then(() => child.kill('SIGKILL'))]);
}

test('connect mode can use an already-running loopback server without killing it', async () => {
  const runtimeDir = await mkdtemp(join(tmpdir(), 'u-hidden-connect-'));
  const server = startServer(runtimeDir);

  try {
    const ready = await waitForReady(server);
    const result = runCli(['run', 'examples/minimal-session.json', '--connect', `http://127.0.0.1:${ready.port}`, '--json'], {
      APP_DATA_DIR: runtimeDir,
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const payload = JSON.parse(result.stdout.trim());
    assert.equal(payload.ok, true);
    assert.equal(payload.baseUrl, `http://127.0.0.1:${ready.port}`);

    const health = await fetch(`http://127.0.0.1:${ready.port}/api/health`);
    assert.equal(health.status, 200, 'connect mode must not kill external server');
  } finally {
    await stop(server.child);
    await rm(runtimeDir, { recursive: true, force: true });
  }
});

test('stdio reports protocol errors as NDJSON without natural-language stdout', async () => {
  const runtimeDir = await mkdtemp(join(tmpdir(), 'u-hidden-stdio-'));
  const child = spawn(process.execPath, ['src/st_cli.js', 'stdio'], {
    cwd: root,
    env: { ...process.env, APP_DATA_DIR: runtimeDir },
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

  try {
    child.stdin.write(`${JSON.stringify({ id: 'bad-1', op: 'unknown' })}\n`);
    child.stdin.end();
    await Promise.race([once(child, 'exit'), delay(5_000).then(() => assert.fail('stdio timed out'))]);

    assert.equal(stderr.trim(), '');
    const lines = stdout.trim().split('\n').filter(Boolean);
    assert.equal(lines.length, 1);
    const response = JSON.parse(lines[0]);
    assert.equal(response.id, 'bad-1');
    assert.equal(response.ok, false);
    assert.match(response.error, /unknown/i);
  } finally {
    await rm(runtimeDir, { recursive: true, force: true });
  }
});

test('non-loopback connect URLs are rejected before any HTTP call', () => {
  const result = runCli(['run', 'examples/minimal-session.json', '--connect', 'https://example.com:443', '--json']);
  assert.notEqual(result.status, 0);
  const payload = JSON.parse((result.stdout || result.stderr).trim());
  assert.equal(payload.ok, false);
  assert.match(payload.error, /loopback/i);
});
