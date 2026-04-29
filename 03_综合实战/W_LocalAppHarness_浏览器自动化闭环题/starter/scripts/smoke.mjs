import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function run(args) {
  return spawnSync(process.execPath, ['src/harness_cli.js', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 35_000,
  });
}

function parseStdout(result, label) {
  if (result.status !== 0) {
    throw new Error(`${label} failed:\nstdout=${result.stdout}\nstderr=${result.stderr}`);
  }
  return JSON.parse(result.stdout.trim());
}

const tempDir = mkdtempSync(join(tmpdir(), 'local-app-harness-smoke-'));
try {
  const tracePath = join(tempDir, 'smoke-trace.ndjson');
  const artifactDir = join(tempDir, 'artifacts');

  const runPayload = parseStdout(run([
    'run',
    'examples/checkout-scenario.json',
    '--json',
    '--trace',
    tracePath,
    '--artifacts',
    artifactDir,
  ]), 'run');

  if (!runPayload.ok || runPayload.completedSteps !== 11 || !/Order confirmed for Ada/.test(runPayload.finalText)) {
    throw new Error(`unexpected run payload: ${JSON.stringify(runPayload)}`);
  }

  const replayPayload = parseStdout(run(['replay', tracePath, '--json']), 'replay');
  if (!replayPayload.ok || replayPayload.mode !== 'replay' || replayPayload.completedSteps !== 11) {
    throw new Error(`unexpected replay payload: ${JSON.stringify(replayPayload)}`);
  }

  console.log('smoke passed');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
