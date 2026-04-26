import test from 'node:test';
import assert from 'node:assert/strict';

import { buildOpsDashboardResponse } from './build_ops_dashboard.js';
import type { Incident, Service } from './types.js';

test('returns the exact dashboard response contract for mixed services', () => {
  const services: Service[] = [
    { name: 'billing', tier: 'standard' },
    { name: 'api', tier: 'critical' },
    { name: 'search', tier: 'critical' },
  ];
  const incidents: Incident[] = [
    {
      id: 'INC-2',
      service: 'api',
      owner: 'alice',
      severity: 'high',
      status: 'open',
      openedAt: '2026-04-07T09:00:00Z',
    },
    {
      id: 'INC-1',
      service: 'api',
      owner: 'alice',
      severity: 'critical',
      status: 'open',
      openedAt: '2026-04-07T11:00:00Z',
    },
    {
      id: 'INC-3',
      service: 'billing',
      owner: 'bob',
      severity: 'high',
      status: 'acknowledged',
      openedAt: '2026-04-07T10:00:00Z',
    },
    {
      id: 'INC-4',
      service: 'billing',
      owner: 'bob',
      severity: 'low',
      status: 'resolved',
      openedAt: '2026-04-07T08:00:00Z',
    },
  ];

  assert.deepEqual(
    buildOpsDashboardResponse(services, incidents, '2026-04-07T12:00:00Z'),
    {
      generatedAt: '2026-04-07T12:00:00Z',
      summary: {
        totalServices: 3,
        impactedServices: 2,
        openCriticalCount: 1,
      },
      owners: [
        { owner: 'alice', openCount: 2, highestSeverity: 'critical' },
        { owner: 'bob', openCount: 1, highestSeverity: 'high' },
      ],
      services: [
        { service: 'api', highestSeverity: 'critical', openCount: 2 },
        { service: 'billing', highestSeverity: 'high', openCount: 1 },
        { service: 'search', highestSeverity: 'none', openCount: 0 },
      ],
    },
  );
});

test('does not mutate caller-owned service or incident arrays', () => {
  const services: Service[] = [
    { name: 'worker', tier: 'standard' },
    { name: 'api', tier: 'critical' },
  ];
  const incidents: Incident[] = [
    {
      id: 'INC-2',
      service: 'api',
      owner: 'alice',
      severity: 'high',
      status: 'open',
      openedAt: '2026-04-07T09:00:00Z',
    },
    {
      id: 'INC-1',
      service: 'api',
      owner: 'alice',
      severity: 'critical',
      status: 'open',
      openedAt: '2026-04-07T11:00:00Z',
    },
  ];
  const originalServices = services.map((service) => ({ ...service }));
  const originalIncidents = incidents.map((incident) => ({ ...incident }));

  buildOpsDashboardResponse(services, incidents, '2026-04-07T12:00:00Z');

  assert.deepEqual(services, originalServices);
  assert.deepEqual(incidents, originalIncidents);
});
