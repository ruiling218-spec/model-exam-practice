import { focusLabel } from "./dispatch_policy_registry.js";

function flattenQueues(queue) {
  return [
    ...queue.active.map((entry) => ({ ...entry, queueLabel: "active" })),
    ...queue.retry.map((entry) => ({ ...entry, queueLabel: "retry" })),
    ...queue.manualReview.map((entry) => ({ ...entry, queueLabel: "manual-review" })),
    ...queue.handoff.map((entry) => ({ ...entry, queueLabel: "handoff" })),
  ];
}

function summarizeBuckets(queue) {
  return {
    active: queue.active.length,
    retry: queue.retry.length,
    manualReview: queue.manualReview.length,
    handoff: queue.handoff.length,
    resolved: queue.resolved.length,
  };
}

function buildInspector(timeline, flattened) {
  const firstCard = timeline.cards[0];
  if (!firstCard) {
    return null;
  }

  const queueEntry = flattened.find((entry) => entry.dispatchId === firstCard.dispatchId) ?? null;

  return {
    dispatchId: firstCard.dispatchId,
    title: firstCard.title,
    owner: firstCard.owner,
    queueLabel: queueEntry?.queueLabel ?? firstCard.bucket,
    tone: firstCard.tone,
    updatedAt: firstCard.updatedAt,
  };
}

export function buildDispatchDigest({ queue, timeline, focusMode }) {
  const flattened = flattenQueues(queue);
  const bucketSummary = summarizeBuckets(queue);
  const label = focusLabel(focusMode);

  return {
    header: `${label} · ${timeline.cards.length} visible cards`,
    bucketSummary,
    cards: flattened.map((entry) => ({
      dispatchId: entry.dispatchId,
      title: entry.title,
      queueLabel: entry.queueLabel,
      owner: entry.owner,
      tone: entry.tone,
    })),
    inspector: buildInspector(timeline, flattened),
  };
}
