const KNOWN_STATUSES = new Set(['queued', 'running', 'succeeded', 'failed', 'blocked']);

export function buildReleaseRollup(records, options = {}) {
  const includeBlocked = options.includeBlocked !== false;
  const sortedRecords = records.sort((left, right) => left.service.localeCompare(right.service));
  const summary = {
    total: 0,
    active: 0,
    failed: 0,
    blocked: 0,
    prodSucceededMinutes: 0,
  };
  const owners = new Map();
  const warnings = [];

  for (const rawRecord of sortedRecords) {
    if (!rawRecord || typeof rawRecord.service !== 'string') {
      warnings.push('Invalid record: missing service');
      continue;
    }

    const service = rawRecord.service.trim();
    const env = typeof rawRecord.env === 'string' ? rawRecord.env.trim() : 'unknown';
    const key = `${service}@${env}`;
    const ownerText = typeof rawRecord.owner === 'string' ? rawRecord.owner.trim() : '';
    const owner = ownerText || 'unknown';
    if (!ownerText) {
      warnings.push(`Missing owner: ${key}`);
    }

    const status = typeof rawRecord.status === 'string' ? rawRecord.status.trim() : '';
    if (!KNOWN_STATUSES.has(status)) {
      warnings.push(`Unknown status: ${key} -> ${status || 'empty'}`);
      continue;
    }

    if (status === 'blocked' && !includeBlocked) {
      continue;
    }

    summary.total += 1;

    if (status === 'queued' || status === 'running') {
      summary.active += 1;
    }
    if (status === 'failed') {
      summary.failed += 1;
    }
    if (status === 'blocked') {
      summary.blocked += 1;
    }

    if (status === 'succeeded' && env === 'prod') {
      if (typeof rawRecord.durationMinutes === 'number') {
        summary.prodSucceededMinutes += rawRecord.durationMinutes;
      } else {
        warnings.push(`Missing duration for succeeded release: ${key}`);
      }
    }

    if (!owners.has(owner)) {
      owners.set(owner, { owner, total: 0, failed: 0 });
    }

    const ownerSummary = owners.get(owner);
    ownerSummary.total += 1;
    if (status === 'failed') {
      ownerSummary.failed += 1;
    }
    if (status === 'blocked' && includeBlocked) {
      ownerSummary.total += 0;
    }
    if (status === 'queued' || status === 'running') {
      ownerSummary.total += 0;
    }
    if (status === 'succeeded') {
      ownerSummary.total += 0;
    }
  }

  const ownerRows = Array.from(owners.values()).sort((left, right) => {
    if (right.failed !== left.failed) {
      return right.failed - left.failed;
    }
    return left.owner.localeCompare(right.owner);
  });

  return {
    summary,
    owners: ownerRows,
    warnings,
  };
}
