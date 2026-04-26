import {
  bucketForDispatch,
  isDispatchSuppressed,
  isVisibleInFocus,
  toneForDispatch,
} from "./dispatch_policy_registry.js";

function buildCard(dispatch, selectedDispatchId) {
  const bucket = bucketForDispatch(dispatch);

  return {
    dispatchId: dispatch.dispatchId,
    title: dispatch.title,
    service: dispatch.service,
    owner: dispatch.owner,
    severity: dispatch.severity,
    status: dispatch.status,
    bucket,
    tone: toneForDispatch(dispatch),
    selected: dispatch.dispatchId === selectedDispatchId,
    updatedAt: dispatch.updatedAt,
    summary: dispatch.summary,
  };
}

function compareCards(left, right) {
  if (left.bucket !== right.bucket) {
    return left.bucket.localeCompare(right.bucket);
  }

  if (left.updatedAt !== right.updatedAt) {
    return right.updatedAt.localeCompare(left.updatedAt);
  }

  return left.dispatchId.localeCompare(right.dispatchId);
}

export function buildDispatchTimeline(dispatches = [], options = {}) {
  const focusMode = options.focusMode ?? "all";
  const selectedDispatchId = options.selectedDispatchId ?? null;
  const now = options.now;

  const cards = [];
  let hiddenResolvedCount = 0;
  let suppressedResolvedCount = 0;

  for (const dispatch of dispatches) {
    const bucket = bucketForDispatch(dispatch);
    const suppressed = isDispatchSuppressed(dispatch, now);
    const visible = isVisibleInFocus(dispatch, focusMode, {
      now,
      selectedOwner: options.selectedOwner,
    });

    if (bucket === "resolved" && suppressed) {
      suppressedResolvedCount += 1;
    }

    if (!visible) {
      if (bucket === "resolved" && suppressed) {
        hiddenResolvedCount += 1;
      }
      continue;
    }

    cards.push(buildCard(dispatch, selectedDispatchId));
  }

  cards.sort(compareCards);

  return {
    cards,
    hiddenResolvedCount,
    suppressedResolvedCount,
    visibleDispatchIds: cards.map((card) => card.dispatchId),
  };
}
