import type {
  Incident,
  OpsDashboardResponse,
  OwnerDigest,
  Service,
  ServiceDigest,
  Severity,
} from './types.js';

const severityRank: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

type OwnerSummary = {
  openCount: number;
  highestSeverity: Severity | 'none';
};

function toOrderedArray<T>(
  items: ReadonlyArray<T>,
  compare: (left: T, right: T) => number,
): T[] {
  const orderedItems = items as T[];
  orderedItems.sort(compare);
  return orderedItems;
}

export function buildOpsDashboardResponse(
  services: ReadonlyArray<Service>,
  incidents: ReadonlyArray<Incident>,
  generatedAtIso: string,
): OpsDashboardResponse {
  const sortedServices = toOrderedArray(services, (left: Service, right: Service) =>
    left.name.localeCompare(right.name),
  );
  const sortedIncidents = toOrderedArray(incidents, (left: Incident, right: Incident) =>
    left.openedAt.localeCompare(right.openedAt),
  );

  const serviceRows: ServiceDigest[] = sortedServices.map((service: Service) => {
    const openIncidents = sortedIncidents.filter(
      (incident: Incident) => incident.service === service.name && incident.status !== 'resolved',
    );

    return {
      service: service.name,
      highestSeverity: openIncidents.length === 0 ? 'none' : openIncidents[0]!.severity,
      openCount: openIncidents.length,
    };
  });

  const owners = new Map<string, OwnerSummary>();
  for (const incident of sortedIncidents) {
    if (incident.status === 'resolved') {
      continue;
    }

    const current: OwnerSummary = owners.get(incident.owner) ?? { openCount: 0, highestSeverity: 'none' };
    current.openCount += 1;

    const currentSeverity: Severity | 'none' = current.highestSeverity;
    if (currentSeverity === 'none') {
      current.highestSeverity = incident.severity;
    } else if (severityRank[incident.severity] > severityRank[currentSeverity]) {
      current.highestSeverity = incident.severity;
    }
    owners.set(incident.owner, current);
  }

  const ownerRows: OwnerDigest[] = Array.from(owners.entries())
    .map(([owner, summary]) => ({
      owner,
      openCount: summary.openCount,
      highestSeverity: summary.highestSeverity,
    }))
    .sort((left, right) => left.owner.localeCompare(right.owner));

  const openCriticalCount = sortedIncidents.filter(
    (incident: Incident) => incident.status !== 'resolved' && incident.severity === 'critical',
  ).length;

  return {
    generatedAt: generatedAtIso,
    summary: {
      totalServices: sortedServices.length,
      impactedServices: serviceRows.filter((row) => row.openCount > 0).length,
      openCriticalCount,
    },
    owners: ownerRows,
    services: serviceRows.sort((left, right) => left.service.localeCompare(right.service)),
  };
}
