const SEVERITY_WEIGHT = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function toIsoText(value) {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

function normalizeBoolean(value) {
  return value === true;
}

function normalizeSeverity(value) {
  if (typeof value !== "string") {
    return "low";
  }

  const lowered = value.toLowerCase();
  return Object.hasOwn(SEVERITY_WEIGHT, lowered) ? lowered : "low";
}

function normalizeStatus(value) {
  if (typeof value !== "string") {
    return "active";
  }

  const lowered = value.toLowerCase();
  if (["active", "blocked", "resolved", "handoff"].includes(lowered)) {
    return lowered;
  }

  return "active";
}

function takeLatestDefined(previous, next) {
  return next == null ? previous : next;
}

function takeLatestNonEmpty(previous, next) {
  if (typeof next === "string" && next.trim()) {
    return next.trim();
  }

  return previous;
}

function mergeSources(previous = [], next = []) {
  const combined = new Set([...previous, ...next].filter(Boolean));
  return [...combined].sort();
}

function compareUpdatedAtAscending(left, right) {
  return String(left.updatedAt ?? "").localeCompare(String(right.updatedAt ?? ""));
}

function normalizeRecord(record = {}) {
  return {
    dispatchId: String(record.dispatchId ?? "").trim(),
    service: String(record.service ?? "unknown").trim() || "unknown",
    owner: String(record.owner ?? "unassigned").trim() || "unassigned",
    status: normalizeStatus(record.status),
    severity: normalizeSeverity(record.severity),
    title: typeof record.title === "string" ? record.title.trim() : "",
    summary: typeof record.summary === "string" ? record.summary.trim() : "",
    retryable: normalizeBoolean(record.retryable),
    manualOnly: normalizeBoolean(record.manualOnly),
    needsHandoff: normalizeBoolean(record.needsHandoff),
    suppressedUntil: toIsoText(record.suppressedUntil),
    updatedAt: toIsoText(record.updatedAt) ?? "1970-01-01T00:00:00.000Z",
    sources: Array.isArray(record.sources)
      ? record.sources.filter(Boolean).map((source) => String(source))
      : record.source
        ? [String(record.source)]
        : [],
  };
}

function mergeNormalizedRecord(previous, next) {
  const nextSeverityWeight = SEVERITY_WEIGHT[next.severity];
  const previousSeverityWeight = SEVERITY_WEIGHT[previous.severity];

  return {
    dispatchId: previous.dispatchId,
    service: takeLatestDefined(previous.service, next.service),
    owner: takeLatestDefined(previous.owner, next.owner),
    status: takeLatestDefined(previous.status, next.status),
    severity: nextSeverityWeight >= previousSeverityWeight ? next.severity : previous.severity,
    title: takeLatestNonEmpty(previous.title, next.title),
    summary: takeLatestNonEmpty(previous.summary, next.summary),
    retryable: takeLatestDefined(previous.retryable, next.retryable),
    manualOnly: takeLatestDefined(previous.manualOnly, next.manualOnly),
    needsHandoff: takeLatestDefined(previous.needsHandoff, next.needsHandoff),
    suppressedUntil: takeLatestDefined(previous.suppressedUntil, next.suppressedUntil),
    updatedAt: takeLatestDefined(previous.updatedAt, next.updatedAt),
    firstSeenAt:
      String(previous.firstSeenAt ?? previous.updatedAt).localeCompare(String(next.updatedAt)) <= 0
        ? previous.firstSeenAt ?? previous.updatedAt
        : next.updatedAt,
    sources: mergeSources(previous.sources, next.sources),
  };
}

function toDispatchSnapshot(record) {
  return {
    dispatchId: record.dispatchId,
    service: record.service,
    owner: record.owner,
    status: record.status,
    severity: record.severity,
    title: record.title || `${record.service} dispatch`,
    summary: record.summary || "No summary provided",
    retryable: record.retryable,
    manualOnly: record.manualOnly,
    needsHandoff: record.needsHandoff,
    suppressedUntil: record.suppressedUntil,
    updatedAt: record.updatedAt,
    firstSeenAt: record.firstSeenAt ?? record.updatedAt,
    sources: [...record.sources],
  };
}

export function normalizeDispatchRecords(records = []) {
  const normalizedInputs = records
    .map((record) => normalizeRecord(record))
    .filter((record) => record.dispatchId);

  normalizedInputs.sort(compareUpdatedAtAscending);

  const mergedById = new Map();

  for (const record of normalizedInputs) {
    const existing = mergedById.get(record.dispatchId);
    if (!existing) {
      mergedById.set(record.dispatchId, {
        ...record,
        firstSeenAt: record.updatedAt,
      });
      continue;
    }

    mergedById.set(record.dispatchId, mergeNormalizedRecord(existing, record));
  }

  return [...mergedById.values()]
    .map((record) => toDispatchSnapshot(record))
    .sort((left, right) => {
      if (left.updatedAt !== right.updatedAt) {
        return right.updatedAt.localeCompare(left.updatedAt);
      }

      return left.dispatchId.localeCompare(right.dispatchId);
    });
}
