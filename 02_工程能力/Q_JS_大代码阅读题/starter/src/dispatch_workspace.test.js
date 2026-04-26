import test from "node:test";
import assert from "node:assert/strict";

import { buildDispatchWorkspace } from "./build_dispatch_workspace.js";

test("manual-only blocked dispatches route to manual review instead of retry", () => {
  const workspace = buildDispatchWorkspace(
    [
      {
        dispatchId: "d-1",
        service: "db",
        owner: "atlas",
        status: "blocked",
        severity: "high",
        title: "Primary lag",
        retryable: true,
        manualOnly: true,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:00:00.000Z",
      },
    ],
    { focusMode: "all", now: "2026-04-14T10:10:00.000Z" },
  );

  assert.deepEqual(
    workspace.queue.manualReview.map((entry) => entry.dispatchId),
    ["d-1"],
  );
  assert.equal(workspace.queue.retry.length, 0);
});

test("active-owner focus hides suppressed resolved dispatches but still counts them", () => {
  const workspace = buildDispatchWorkspace(
    [
      {
        dispatchId: "d-2",
        service: "api",
        owner: "atlas",
        status: "resolved",
        severity: "medium",
        title: "Latency stabilized",
        retryable: false,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: "2026-04-14T11:00:00.000Z",
        updatedAt: "2026-04-14T10:00:00.000Z",
      },
    ],
    {
      focusMode: "active-owner",
      selectedOwner: "atlas",
      now: "2026-04-14T10:30:00.000Z",
    },
  );

  assert.equal(workspace.timeline.cards.length, 0);
  assert.equal(workspace.summary.hiddenResolvedCount, 1);
});

test("normalization preserves an earlier non-empty title when the newest record blanks it out", () => {
  const workspace = buildDispatchWorkspace(
    [
      {
        dispatchId: "d-3",
        service: "queue",
        owner: "rhea",
        status: "active",
        severity: "high",
        title: "Queue depth spike",
        retryable: false,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T09:00:00.000Z",
      },
      {
        dispatchId: "d-3",
        service: "queue",
        owner: "rhea",
        status: "active",
        severity: "high",
        title: "",
        retryable: false,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:00:00.000Z",
      },
    ],
    { focusMode: "all", now: "2026-04-14T10:10:00.000Z" },
  );

  assert.equal(workspace.normalized[0].title, "Queue depth spike");
});

test("digest keeps queue ordering stable", () => {
  const workspace = buildDispatchWorkspace(
    [
      {
        dispatchId: "d-active",
        service: "api",
        owner: "atlas",
        status: "active",
        severity: "critical",
        title: "API saturation",
        retryable: false,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:05:00.000Z",
      },
      {
        dispatchId: "d-retry",
        service: "db",
        owner: "atlas",
        status: "blocked",
        severity: "high",
        title: "Replica drift",
        retryable: true,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:04:00.000Z",
      },
      {
        dispatchId: "d-manual",
        service: "queue",
        owner: "rhea",
        status: "blocked",
        severity: "high",
        title: "Poison batch",
        retryable: false,
        manualOnly: true,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:03:00.000Z",
      },
      {
        dispatchId: "d-handoff",
        service: "search",
        owner: "milo",
        status: "active",
        severity: "medium",
        title: "Indexer ownership transfer",
        retryable: false,
        manualOnly: false,
        needsHandoff: true,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:02:00.000Z",
      },
    ],
    { focusMode: "all", now: "2026-04-14T10:10:00.000Z" },
  );

  assert.deepEqual(
    workspace.digest.cards.map((card) => card.queueLabel),
    ["active", "retry", "manual-review", "handoff"],
  );
});

test("handoff-only focus mode stays consistent across timeline summary and digest", () => {
  const workspace = buildDispatchWorkspace(
    [
      {
        dispatchId: "d-4",
        service: "api",
        owner: "atlas",
        status: "active",
        severity: "high",
        title: "Warm standby handoff",
        retryable: false,
        manualOnly: false,
        needsHandoff: true,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:10:00.000Z",
      },
      {
        dispatchId: "d-5",
        service: "db",
        owner: "atlas",
        status: "blocked",
        severity: "high",
        title: "Replica drift",
        retryable: true,
        manualOnly: false,
        needsHandoff: false,
        suppressedUntil: null,
        updatedAt: "2026-04-14T10:09:00.000Z",
      },
    ],
    { focusMode: "handoff-only", now: "2026-04-14T10:20:00.000Z" },
  );

  assert.deepEqual(
    workspace.timeline.cards.map((card) => card.dispatchId),
    ["d-4"],
  );
  assert.equal(workspace.summary.visibleCardCount, 1);
  assert.equal(workspace.summary.focusLabel, "Handoff");
  assert.deepEqual(
    workspace.digest.cards.map((card) => card.dispatchId),
    ["d-4"],
  );
});
