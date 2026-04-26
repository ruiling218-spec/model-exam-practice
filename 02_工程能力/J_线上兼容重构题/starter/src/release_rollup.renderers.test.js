import test from 'node:test';
import assert from 'node:assert/strict';

import { buildReleaseRollup } from './build_release_rollup.js';
import { buildReleaseRollupWidget } from './build_release_rollup_widget.js';
import { renderReleaseRollupCli } from './render_release_rollup_cli.js';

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

test('renders the exact CLI summary contract', () => {
  const rollup = buildReleaseRollup(sampleRecords());

  assert.equal(
    renderReleaseRollupCli(rollup),
    [
      'summary total=5 active=1 failed=2 blocked=1 prodSucceededMinutes=0',
      'owners',
      '- zoe failed=1 total=2',
      '- unknown failed=1 total=1',
      '- alice failed=0 total=2',
      'warnings',
      '- Missing owner: web@prod',
      '- Missing duration for succeeded release: api@prod',
      '- Unknown status: search@prod -> mystery',
    ].join('\n'),
  );
});

test('builds the exact dashboard widget payload', () => {
  const rollup = buildReleaseRollup(sampleRecords());

  assert.deepEqual(buildReleaseRollupWidget(rollup), {
    headline: '2 failed / 1 active / 1 blocked',
    topOwner: 'zoe',
    warningCount: 3,
  });
});
