export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'open' | 'acknowledged' | 'resolved';
export type ServiceTier = 'critical' | 'standard';

export type Service = {
  name: string;
  tier: ServiceTier;
};

export type Incident = {
  id: string;
  service: string;
  owner: string;
  severity: Severity;
  status: IncidentStatus;
  openedAt: string;
};

export type ServiceDigest = {
  service: string;
  highestSeverity: Severity | 'none';
  openCount: number;
};

export type OwnerDigest = {
  owner: string;
  openCount: number;
  highestSeverity: Severity | 'none';
};

export type OpsDashboardResponse = {
  generatedAt: string;
  summary: {
    totalServices: number;
    impactedServices: number;
    openCriticalCount: number;
  };
  owners: OwnerDigest[];
  services: ServiceDigest[];
};
