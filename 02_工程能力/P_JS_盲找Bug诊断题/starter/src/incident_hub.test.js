import test from "node:test";
import assert from "node:assert/strict";

import { createIncidentHub } from "./create_incident_hub.js";

test("live delivery still reaches exact-topic and wildcard subscribers", () => {
  const hub = createIncidentHub({ historyLimit: 8 });
  const seen = [];

  hub.subscribe("ops.db", (event) => {
    seen.push(`exact:${event.topic}:${event.sequence}`);
  });
  hub.subscribe("*", (event) => {
    seen.push(`wild:${event.topic}:${event.sequence}`);
  });

  const published = hub.publish("ops.db", { incidentId: "inc-1", severity: "high" });

  assert.equal(published.sequence, 1);
  assert.deepEqual(seen, ["exact:ops.db:1", "wild:ops.db:1"]);
});

test("backlog replay keeps the hand-off event at the saved cursor boundary", () => {
  const hub = createIncidentHub({ historyLimit: 8 });

  const first = hub.publish("ops.db", {
    incidentId: "inc-1",
    stage: "handoff",
    severity: "high",
  });
  const second = hub.publish("ops.db", {
    incidentId: "inc-1",
    stage: "acknowledged",
    severity: "high",
  });

  const replay = hub.snapshot({
    topic: "ops.db",
    cursorSequence: first.sequence,
    includeCursor: true,
  });

  assert.deepEqual(
    replay.map((event) => event.sequence),
    [first.sequence, second.sequence],
  );
  assert.equal(replay[0].payload.stage, "handoff");
});

test("backlog history preserves the original payload snapshot", () => {
  const hub = createIncidentHub({ historyLimit: 8 });
  const payload = {
    incidentId: "inc-2",
    severity: "medium",
    labels: ["database"],
  };

  hub.publish("ops.db", payload);
  payload.severity = "critical";
  payload.labels.push("page");

  const replay = hub.snapshot({ topic: "ops.db" });

  assert.equal(replay[0].payload.severity, "medium");
  assert.deepEqual(replay[0].payload.labels, ["database"]);
});

test("temporary audit subscriptions detach cleanly without duplicate later deliveries", () => {
  const hub = createIncidentHub({ historyLimit: 8 });
  const seen = [];
  const listener = (event) => {
    seen.push(event.sequence);
  };

  const stopFirst = hub.subscribe("*", listener, { mode: "audit" });
  stopFirst();

  const stopSecond = hub.subscribe("*", listener, { mode: "audit" });
  hub.publish("ops.api", {
    incidentId: "inc-3",
    severity: "low",
  });
  stopSecond();

  assert.deepEqual(seen, [1]);
  assert.equal(hub.metrics().listenerCount, 0);
});
