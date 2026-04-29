import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

import { cleanupDir, createTempDir, runCli, startNodeProcess, stopProcess } from './test_helpers.js';

test('run command starts app, executes scenario, and writes trace', async () => {
  const tempDir = await createTempDir();
  const tracePath = join(tempDir, 'checkout-trace.ndjson');
  const artifactDir = join(tempDir, 'artifacts');

  try {
    const result = await runCli([
      'run',
      'examples/checkout-scenario.json',
      '--json',
      '--trace',
      tracePath,
      '--artifacts',
      artifactDir,
    ], { timeoutMs: 30_000 });

    assert.equal(result.exitCode, 0, result.stderr || result.stdout);
    const payload = JSON.parse(result.stdout.trim());
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, 'run');
    assert.equal(payload.scenarioId, 'checkout-happy-path');
    assert.equal(payload.failedSteps, 0);
    assert.equal(payload.completedSteps, 11);
    assert.match(payload.baseUrl, /^http:\/\/127\.0\.0\.1:\d+/);
    assert.match(payload.finalText, /Order confirmed for Ada/);

    const trace = (await readFile(tracePath, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
    assert.ok(trace.some(event => event.type === 'scenario.started'));
    assert.ok(trace.some(event => event.type === 'app.ready'));
    assert.ok(trace.some(event => event.type === 'snapshot.captured'));
    assert.ok(trace.some(event => event.type === 'scenario.completed'));
  } finally {
    await cleanupDir(tempDir);
  }
});

test('stdio command returns one clean NDJSON response per request', async () => {
  const tempDir = await createTempDir();
  const tracePath = join(tempDir, 'stdio-trace.ndjson');
  const artifactDir = join(tempDir, 'stdio-artifacts');
  const cli = startNodeProcess(['src/harness_cli.js', 'stdio']);

  try {
    cli.child.stdin.write(`${JSON.stringify({
      id: 'req-1',
      op: 'run',
      scenarioPath: 'examples/checkout-scenario.json',
      tracePath,
      artifactDir,
    })}\n`);
    cli.child.stdin.end();

    await Promise.race([
      once(cli.child, 'exit'),
      delay(30_000).then(() => assert.fail('stdio timed out')),
    ]);

    const { stdout } = cli.readOutput();
    const lines = stdout.trim().split('\n').filter(Boolean);
    assert.equal(lines.length, 1);
    const response = JSON.parse(lines[0]);
    assert.equal(response.id, 'req-1');
    assert.equal(response.ok, true);
    assert.equal(response.scenarioId, 'checkout-happy-path');
    assert.match(response.finalText, /Order confirmed for Ada/);
    await stat(tracePath);
  } finally {
    await stopProcess(cli);
    await cleanupDir(tempDir);
  }
});

test('replay command summarizes an existing trace without browser output', async () => {
  const tempDir = await createTempDir();
  const tracePath = join(tempDir, 'replay-source.ndjson');
  const artifactDir = join(tempDir, 'replay-artifacts');

  try {
    const runResult = await runCli([
      'run',
      'examples/checkout-scenario.json',
      '--json',
      '--trace',
      tracePath,
      '--artifacts',
      artifactDir,
    ], { timeoutMs: 30_000 });
    assert.equal(runResult.exitCode, 0, runResult.stderr || runResult.stdout);

    const replayResult = await runCli(['replay', tracePath, '--json']);
    assert.equal(replayResult.exitCode, 0, replayResult.stderr || replayResult.stdout);
    const payload = JSON.parse(replayResult.stdout.trim());
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, 'replay');
    assert.equal(payload.scenarioId, 'checkout-happy-path');
    assert.equal(payload.completedSteps, 11);
    assert.equal(payload.failedSteps, 0);
    assert.match(payload.finalText, /Order confirmed for Ada/);
  } finally {
    await cleanupDir(tempDir);
  }
});
