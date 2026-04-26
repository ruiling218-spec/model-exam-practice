import test from 'node:test';
import assert from 'node:assert/strict';

import { buildOpsDashboardResponse } from '../starter/src/build_ops_dashboard.js';
import type { Incident, Service } from '../starter/src/types.js';

test('ignores incidents for services that are not present in the service registry', () => {
  const services: Service[] = [
    { name: 'api', tier: 'critical' },
    { name: 'worker', tier: 'standard' },
  ];
  const incidents: Incident[] = [
    {
      id: 'INC-unknown',
      service: 'ghost-service',
      owner: 'mallory',
      severity: 'critical',
      status: 'open',
      openedAt: '2026-04-07T08:00:00Z',
    },
    {
      id: 'INC-api',
      service: 'api',
      owner: 'alice',
      severity: 'high',
      status: 'open',
      openedAt: '2026-04-07T09:00:00Z',
    },
  ];

  assert.deepEqual(
    buildOpsDashboardResponse(services, incidents, '2026-04-07T12:00:00Z'),
    {
      generatedAt: '2026-04-07T12:00:00Z',
      summary: {
        totalServices: 2,
        impactedServices: 1,
        openCriticalCount: 0,
      },
      owners: [{ owner: 'alice', openCount: 1, highestSeverity: 'high' }],
      services: [
        { service: 'api', highestSeverity: 'high', openCount: 1 },
        { service: 'worker', highestSeverity: 'none', openCount: 0 },
      ],
    },
  );
});
