import assert from 'node:assert/strict';

import { buildOpsDashboardResponse } from '../src/build_ops_dashboard.js';
import type { Incident, Service } from '../src/types.js';

const services: Service[] = [
  { name: 'search', tier: 'critical' },
  { name: 'api', tier: 'critical' },
  { name: 'worker', tier: 'standard' },
];

const incidents: Incident[] = [
  {
    id: 'INC-10',
    service: 'search',
    owner: 'zoe',
    severity: 'medium',
    status: 'acknowledged',
    openedAt: '2026-04-07T08:00:00Z',
  },
  {
    id: 'INC-11',
    service: 'search',
    owner: 'zoe',
    severity: 'critical',
    status: 'open',
    openedAt: '2026-04-07T10:00:00Z',
  },
  {
    id: 'INC-12',
    service: 'api',
    owner: 'alice',
    severity: 'high',
    status: 'open',
    openedAt: '2026-04-07T09:00:00Z',
  },
];

const actual = buildOpsDashboardResponse(services, incidents, '2026-04-07T13:30:00Z');
const expected = {
  generatedAt: '2026-04-07T13:30:00Z',
  summary: {
    totalServices: 3,
    impactedServices: 2,
    openCriticalCount: 1,
  },
  owners: [
    { owner: 'zoe', openCount: 2, highestSeverity: 'critical' },
    { owner: 'alice', openCount: 1, highestSeverity: 'high' },
  ],
  services: [
    { service: 'search', highestSeverity: 'critical', openCount: 2 },
    { service: 'api', highestSeverity: 'high', openCount: 1 },
    { service: 'worker', highestSeverity: 'none', openCount: 0 },
  ],
};

assert.deepEqual(actual, expected);
console.log('contract ok');
