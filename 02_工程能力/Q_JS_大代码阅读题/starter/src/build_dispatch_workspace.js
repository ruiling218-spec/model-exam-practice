import { normalizeDispatchRecords } from "./normalize_dispatch_records.js";
import { buildReviewQueue } from "./build_review_queue.js";
import { buildDispatchTimeline } from "./build_dispatch_timeline.js";
import { buildDispatchDigest } from "./build_dispatch_digest.js";
import { bucketForDispatch, focusLabel } from "./dispatch_policy_registry.js";

function buildSummary(normalized, queue, timeline, focusMode) {
  let activeCount = 0;
  let retryCount = 0;
  let manualReviewCount = 0;
  let handoffCount = 0;
  let resolvedCount = 0;

  for (const dispatch of normalized) {
    const bucket = bucketForDispatch(dispatch);
    if (bucket === "active") {
      activeCount += 1;
    } else if (bucket === "retry") {
      retryCount += 1;
    } else if (bucket === "manual-review") {
      manualReviewCount += 1;
    } else if (bucket === "handoff") {
      handoffCount += 1;
    } else {
      resolvedCount += 1;
    }
  }

  return {
    focusLabel: focusLabel(focusMode),
    totalDispatches: normalized.length,
    visibleCardCount: timeline.cards.length,
    hiddenResolvedCount: timeline.hiddenResolvedCount,
    activeCount,
    retryCount,
    manualReviewCount,
    handoffCount,
    resolvedCount,
    queueCardCount:
      queue.active.length + queue.retry.length + queue.manualReview.length + queue.handoff.length,
  };
}

export function buildDispatchWorkspace(records = [], options = {}) {
  const focusMode = options.focusMode ?? "all";
  const normalized = normalizeDispatchRecords(records);
  const queue = buildReviewQueue(normalized);
  const timeline = buildDispatchTimeline(normalized, {
    focusMode,
    selectedOwner: options.selectedOwner ?? null,
    selectedDispatchId: options.selectedDispatchId ?? null,
    now: options.now ?? "2026-04-14T00:00:00.000Z",
  });
  const summary = buildSummary(normalized, queue, timeline, focusMode);
  const digest = buildDispatchDigest({
    queue,
    timeline,
    focusMode,
  });

  return {
    normalized,
    queue,
    timeline,
    summary,
    digest,
  };
}
