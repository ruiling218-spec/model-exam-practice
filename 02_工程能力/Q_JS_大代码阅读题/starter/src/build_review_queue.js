import { bucketForDispatch, compareDispatchPriority, toneForDispatch } from "./dispatch_policy_registry.js";

function toQueueEntry(dispatch) {
  return {
    dispatchId: dispatch.dispatchId,
    service: dispatch.service,
    owner: dispatch.owner,
    title: dispatch.title,
    severity: dispatch.severity,
    status: dispatch.status,
    tone: toneForDispatch(dispatch),
    updatedAt: dispatch.updatedAt,
  };
}

function sortQueue(entries) {
  return [...entries].sort((left, right) => {
    if (left.severity !== right.severity) {
      return left.severity.localeCompare(right.severity);
    }

    if (left.updatedAt !== right.updatedAt) {
      return right.updatedAt.localeCompare(left.updatedAt);
    }

    return left.dispatchId.localeCompare(right.dispatchId);
  });
}

export function buildReviewQueue(dispatches = []) {
  const grouped = {
    active: [],
    retry: [],
    manualReview: [],
    handoff: [],
    resolved: [],
  };

  const sorted = [...dispatches].sort(compareDispatchPriority);

  for (const dispatch of sorted) {
    const entry = toQueueEntry(dispatch);
    const bucket = bucketForDispatch(dispatch);

    if (bucket === "active") {
      grouped.active.push(entry);
      continue;
    }

    if (bucket === "retry") {
      grouped.retry.push(entry);
      continue;
    }

    if (bucket === "manual-review") {
      grouped.manualReview.push(entry);
      continue;
    }

    if (bucket === "handoff") {
      grouped.handoff.push(entry);
      continue;
    }

    grouped.resolved.push(entry);
  }

  return {
    active: sortQueue(grouped.active),
    retry: sortQueue(grouped.retry),
    manualReview: sortQueue(grouped.manualReview),
    handoff: sortQueue(grouped.handoff),
    resolved: sortQueue(grouped.resolved),
  };
}
