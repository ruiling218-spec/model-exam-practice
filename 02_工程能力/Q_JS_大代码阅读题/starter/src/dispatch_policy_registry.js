const BUCKET_PRIORITY = {
  active: 4,
  retry: 3,
  "manual-review": 2,
  handoff: 1,
  resolved: 0,
};

const SEVERITY_PRIORITY = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

function toDate(value) {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isDispatchSuppressed(dispatch, now) {
  const suppressionEnd = toDate(dispatch.suppressedUntil);
  const current = toDate(now) ?? new Date("2026-04-14T00:00:00.000Z");

  if (!suppressionEnd) {
    return false;
  }

  return suppressionEnd.getTime() > current.getTime();
}

export function bucketForDispatch(dispatch) {
  if (dispatch.status === "resolved") {
    return "resolved";
  }

  if (dispatch.needsHandoff) {
    return "handoff";
  }

  if (dispatch.manualOnly) {
    return "manual-review";
  }

  if (dispatch.status === "blocked" && dispatch.retryable) {
    return "retry";
  }

  if (dispatch.status === "blocked") {
    return "manual-review";
  }

  return "active";
}

export function toneForDispatch(dispatch) {
  const bucket = bucketForDispatch(dispatch);

  if (dispatch.severity === "critical") {
    return "red";
  }

  if (bucket === "handoff") {
    return "violet";
  }

  if (bucket === "manual-review") {
    return "amber";
  }

  if (bucket === "retry") {
    return "cyan";
  }

  if (bucket === "resolved") {
    return "slate";
  }

  return "emerald";
}

export function focusLabel(focusMode) {
  switch (focusMode) {
    case "active-owner":
      return "Active owner";
    case "manual-review":
      return "Manual review";
    case "handoff-only":
      return "Handoff";
    default:
      return "All dispatches";
  }
}

function matchesSelectedOwner(dispatch, selectedOwner) {
  if (!selectedOwner) {
    return true;
  }

  return dispatch.owner === selectedOwner;
}

export function isVisibleInFocus(dispatch, focusMode, options = {}) {
  const bucket = bucketForDispatch(dispatch);
  const suppressed = isDispatchSuppressed(dispatch, options.now);

  if (focusMode === "manual-review") {
    return bucket === "manual-review";
  }

  if (focusMode === "active-owner") {
    if (!matchesSelectedOwner(dispatch, options.selectedOwner)) {
      return false;
    }

    if (bucket === "resolved" && suppressed) {
      return false;
    }

    return bucket !== "resolved";
  }

  if (focusMode === "all") {
    return !(bucket === "resolved" && suppressed);
  }

  return true;
}

export function compareDispatchPriority(left, right) {
  const leftBucket = bucketForDispatch(left);
  const rightBucket = bucketForDispatch(right);

  if (BUCKET_PRIORITY[leftBucket] !== BUCKET_PRIORITY[rightBucket]) {
    return BUCKET_PRIORITY[rightBucket] - BUCKET_PRIORITY[leftBucket];
  }

  if (SEVERITY_PRIORITY[left.severity] !== SEVERITY_PRIORITY[right.severity]) {
    return SEVERITY_PRIORITY[right.severity] - SEVERITY_PRIORITY[left.severity];
  }

  if (left.updatedAt !== right.updatedAt) {
    return right.updatedAt.localeCompare(left.updatedAt);
  }

  return left.dispatchId.localeCompare(right.dispatchId);
}
