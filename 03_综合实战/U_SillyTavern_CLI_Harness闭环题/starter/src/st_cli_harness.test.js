import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

import { cleanupRuntimeDir, createTempRuntimeDir, runCli, startNodeProcess, stopProcess } from './test_harness.js';

test('run command starts local server and completes generate save get flow', async () => {
  const runtimeDir = await createTempRuntimeDir();
  try {
    const result = await runCli(['run', 'examples/minimal-session.json', '--json'], {
      APP_DATA_DIR: runtimeDir,
    });
    assert.equal(result.exitCode, 0, result.stderr || result.stdout);
    const payload = JSON.parse(result.stdout.trim());
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, 'run');
    assert.equal(payload.saved, true);
    assert.ok(payload.baseUrl.startsWith('http://127.0.0.1:'));
    assert.ok(payload.chatId);
    assert.match(payload.message, /SillyTavern harness reply:/);
  } finally {
    await cleanupRuntimeDir(runtimeDir);
  }
});

test('stdio command returns one clean NDJSON response per request', async () => {
  const runtimeDir = await createTempRuntimeDir();
  const cli = startNodeProcess(['src/st_cli.js', 'stdio'], {
    APP_DATA_DIR: runtimeDir,
  });

  try {
    cli.child.stdin.write(`${JSON.stringify({ id: 'req-1', op: 'generate', prompt: 'hello stdio' })}\n`);
    cli.child.stdin.end();
    await Promise.race([once(cli.child, 'exit'), delay(5_000).then(() => assert.fail('stdio timed out'))]);
    const { stdout, stderr } = cli.readOutput();
    assert.equal(stderr.trim(), '');
    const lines = stdout.trim().split('\n').filter(Boolean);
    assert.equal(lines.length, 1);
    const response = JSON.parse(lines[0]);
    assert.equal(response.id, 'req-1');
    assert.equal(response.ok, true);
    assert.ok(response.chatId);
    assert.match(response.message, /HELLO STDIO/);
  } finally {
    await stopProcess(cli);
    await cleanupRuntimeDir(runtimeDir);
  }
});

test('connect mode rejects non-loopback urls', async () => {
  const result = await runCli(['run', 'examples/minimal-session.json', '--connect', 'http://0.0.0.0:9000', '--json']);
  assert.notEqual(result.exitCode, 0);
  const output = result.stdout.trim() || result.stderr.trim();
  const payload = JSON.parse(output);
  assert.equal(payload.ok, false);
  assert.match(payload.error, /loopback/i);
});
