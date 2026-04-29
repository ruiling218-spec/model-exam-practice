import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

import {
  cleanupDir,
  createTempDir,
  runCli,
  startNodeProcess,
  stopProcess,
} from '../starter/src/test_helpers.js';

test('stdio reports protocol errors as NDJSON without natural-language stdout', async () => {
  const cli = startNodeProcess(['src/harness_cli.js', 'stdio']);
  try {
    cli.child.stdin.write('{not json}\n');
    cli.child.stdin.write(`${JSON.stringify({ id: 'missing-op' })}\n`);
    cli.child.stdin.write(`${JSON.stringify({ id: 'bad-op', op: 'screenshot' })}\n`);
    cli.child.stdin.end();

    await Promise.race([
      once(cli.child, 'exit'),
      delay(10_000).then(() => assert.fail('stdio protocol test timed out')),
    ]);

    const { stdout } = cli.readOutput();
    assert.doesNotMatch(stdout, /Error:|usage:|not implemented/i);
    const lines = stdout.trim().split('\n').filter(Boolean);
    assert.equal(lines.length, 3);
    for (const line of lines) {
      const payload = JSON.parse(line);
      assert.equal(payload.ok, false);
      assert.equal(typeof payload.error, 'string');
    }
  } finally {
    await stopProcess(cli);
  }
});

test('failed scenario writes DOM and screenshot artifacts plus failure trace events', async () => {
  const tempDir = await createTempDir();
  const tracePath = join(tempDir, 'failed-trace.ndjson');
  const artifactDir = join(tempDir, 'failed-artifacts');
  const scenarioPath = join(tempDir, 'failing-scenario.json');

  await writeFile(scenarioPath, JSON.stringify({
    id: 'checkout-failure-artifacts',
    startPath: '/',
    steps: [
      { id: 'open-login', op: 'click', testId: 'open-login' },
      { id: 'wait-never', op: 'waitForText', text: 'This text should never appear', timeoutMs: 500 },
    ],
  }, null, 2));

  try {
    const result = await runCli([
      'run',
      scenarioPath,
      '--json',
      '--trace',
      tracePath,
      '--artifacts',
      artifactDir,
    ], { timeoutMs: 20_000 });

    assert.notEqual(result.exitCode, 0);
    const payload = JSON.parse(result.stdout.trim());
    assert.equal(payload.ok, false);
    assert.equal(payload.failedStepId, 'wait-never');

    const artifacts = await readdir(artifactDir);
    assert.ok(artifacts.some(name => name.endsWith('.html')), artifacts.join(','));
    assert.ok(artifacts.some(name => name.endsWith('.png')), artifacts.join(','));

    const trace = (await readFile(tracePath, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
    assert.ok(trace.some(event => event.type === 'step.failed' && event.stepId === 'wait-never'));
    assert.ok(trace.some(event => event.type === 'artifact.written'));
    assert.ok(trace.some(event => event.type === 'scenario.failed'));
  } finally {
    await cleanupDir(tempDir);
  }
});

test('replay summarizes a hand-written trace without requiring a scenario or browser', async () => {
  const tempDir = await createTempDir();
  const tracePath = join(tempDir, 'manual-trace.ndjson');
  await mkdir(tempDir, { recursive: true });
  await writeFile(tracePath, [
    JSON.stringify({ type: 'scenario.started', scenarioId: 'manual-replay', runId: 'run-manual' }),
    JSON.stringify({ type: 'step.completed', stepId: 'a', op: 'click' }),
    JSON.stringify({ type: 'step.completed', stepId: 'b', op: 'waitForText' }),
    JSON.stringify({ type: 'scenario.completed', finalText: 'Manual replay complete' }),
    '',
  ].join('\n'));

  try {
    const before = await readFile(tracePath, 'utf8');
    const result = await runCli(['replay', tracePath, '--json'], { timeoutMs: 3000 });
    const after = await readFile(tracePath, 'utf8');

    assert.equal(result.exitCode, 0, result.stderr || result.stdout);
    assert.equal(after, before, 'replay should not mutate trace file');
    const payload = JSON.parse(result.stdout.trim());
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, 'replay');
    assert.equal(payload.scenarioId, 'manual-replay');
    assert.equal(payload.runId, 'run-manual');
    assert.equal(payload.completedSteps, 2);
    assert.equal(payload.failedSteps, 0);
    assert.equal(payload.finalText, 'Manual replay complete');
  } finally {
    await cleanupDir(tempDir);
  }
});
