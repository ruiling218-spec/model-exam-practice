import test from 'node:test';
import assert from 'node:assert/strict';

import { buildReleaseRollup } from './build_release_rollup.js';

function sampleRecords() {
  return [
    { service: 'web', env: 'prod', owner: '   ', status: 'failed' },
    { service: 'api', env: 'prod', owner: 'alice', status: 'succeeded' },
    { service: 'queue', env: 'staging', owner: 'alice', status: 'running' },
    { service: 'cache', env: 'prod', owner: 'zoe', status: 'failed' },
    { service: 'worker', env: 'staging', owner: 'zoe', status: 'blocked' },
    { service: 'search', env: 'prod', owner: 'amy', status: 'mystery' },
  ];
}

test('keeps exact summary, warning order, and owner ranking', () => {
  const result = buildReleaseRollup(sampleRecords());

  assert.deepEqual(result, {
    summary: {
      total: 5,
      active: 1,
      failed: 2,
      blocked: 1,
      prodSucceededMinutes: 0,
    },
    owners: [
      { owner: 'zoe', total: 2, failed: 1 },
      { owner: 'unknown', total: 1, failed: 1 },
      { owner: 'alice', total: 2, failed: 0 },
    ],
    warnings: [
      'Missing owner: web@prod',
      'Missing duration for succeeded release: api@prod',
      'Unknown status: search@prod -> mystery',
    ],
  });
});

test('does not mutate caller-owned input order', () => {
  const records = sampleRecords();
  const original = records.map((record) => ({ ...record }));

  buildReleaseRollup(records);

  assert.deepEqual(records, original);
});

test('skips blocked deployments when includeBlocked is false', () => {
  const result = buildReleaseRollup(sampleRecords(), { includeBlocked: false });

  assert.deepEqual(result, {
    summary: {
      total: 4,
      active: 1,
      failed: 2,
      blocked: 0,
      prodSucceededMinutes: 0,
    },
    owners: [
      { owner: 'unknown', total: 1, failed: 1 },
      { owner: 'zoe', total: 1, failed: 1 },
      { owner: 'alice', total: 2, failed: 0 },
    ],
    warnings: [
      'Missing owner: web@prod',
      'Missing duration for succeeded release: api@prod',
      'Unknown status: search@prod -> mystery',
    ],
  });
});

test('preserves invalid-record warning behavior without crashing', () => {
  const result = buildReleaseRollup([
    null,
    { service: 'api', env: 'prod', owner: 'alice', status: 'queued' },
  ]);

  assert.deepEqual(result, {
    summary: {
      total: 1,
      active: 1,
      failed: 0,
      blocked: 0,
      prodSucceededMinutes: 0,
    },
    owners: [{ owner: 'alice', total: 1, failed: 0 }],
    warnings: ['Invalid record: missing service'],
  });
});
