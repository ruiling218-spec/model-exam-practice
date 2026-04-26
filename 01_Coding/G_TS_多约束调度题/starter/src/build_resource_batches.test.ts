import test from "node:test";
import assert from "node:assert/strict";

import { buildResourceAwareBatches, type Task } from "./build_resource_batches.js";

test("returns an empty plan for an empty task list", () => {
  assert.deepEqual(buildResourceAwareBatches([], 4), []);
});

test("throws on duplicate task ids", () => {
  const tasks: Task[] = [
    { id: "api", points: 2, resource: "backend", deps: [] },
    { id: "api", points: 1, resource: "ops", deps: [] }
  ];

  assert.throws(() => buildResourceAwareBatches(tasks, 4), /Duplicate task id: api/);
});

test("builds deterministic batches under point and resource constraints", () => {
  const tasks: Task[] = [
    { id: "alpha", points: 3, resource: "db", deps: [] },
    { id: "beta", points: 2, resource: "api", deps: [] },
    { id: "delta", points: 1, resource: "web", deps: [] },
    { id: "gamma", points: 1, resource: "db", deps: [] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 4), [
    ["alpha", "delta"],
    ["beta", "gamma"]
  ]);
});

test("handles multi-level dependency chains while respecting resource conflicts", () => {
  const tasks: Task[] = [
    { id: "core", points: 1, resource: "db", deps: [] },
    { id: "api", points: 2, resource: "api", deps: ["core"] },
    { id: "ops", points: 2, resource: "db", deps: ["core"] },
    { id: "web", points: 1, resource: "web", deps: ["api"] },
    { id: "worker", points: 1, resource: "api", deps: ["ops"] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 3), [
    ["core"],
    ["api"],
    ["ops", "web"],
    ["worker"]
  ]);
});

test("allows a single oversized runnable task to occupy its own batch", () => {
  const tasks: Task[] = [
    { id: "infra", points: 6, resource: "db", deps: [] },
    { id: "lint", points: 1, resource: "lint", deps: [] },
    { id: "reporting", points: 1, resource: "api", deps: ["infra"] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 4), [
    ["infra"],
    ["lint", "reporting"]
  ]);
});

test("continues scanning later same-frontier tasks after an earlier miss", () => {
  const tasks: Task[] = [
    { id: "alpha", points: 2, resource: "db", deps: [] },
    { id: "beta", points: 2, resource: "api", deps: [] },
    { id: "delta", points: 1, resource: "web", deps: [] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 3), [
    ["alpha", "delta"],
    ["beta"]
  ]);
});

test("snapshots the runnable frontier at batch start instead of unlocking within the same batch", () => {
  const tasks: Task[] = [
    { id: "alpha", points: 1, resource: "db", deps: [] },
    { id: "beta", points: 1, resource: "api", deps: ["alpha"] },
    { id: "charlie", points: 1, resource: "web", deps: [] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 3), [
    ["alpha", "charlie"],
    ["beta"]
  ]);
});

test("does not mutate the caller's input tasks or nested dependency arrays", () => {
  const tasks: Task[] = [
    { id: "gamma", points: 1, resource: "db", deps: [] },
    { id: "alpha", points: 1, resource: "api", deps: ["gamma"] },
    { id: "beta", points: 1, resource: "web", deps: [] }
  ];
  const before = JSON.parse(JSON.stringify(tasks));

  buildResourceAwareBatches(tasks, 2);

  assert.deepEqual(tasks, before);
});

test("emits an oversized task immediately as an exclusive batch", () => {
  const tasks: Task[] = [
    { id: "alpha-oversized", points: 6, resource: "db", deps: [] },
    { id: "beta", points: 1, resource: "api", deps: [] },
    { id: "charlie", points: 1, resource: "web", deps: [] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 4), [
    ["alpha-oversized"],
    ["beta", "charlie"]
  ]);
});

test("throws on missing dependencies", () => {
  const tasks: Task[] = [{ id: "billing", points: 1, resource: "api", deps: ["auth"] }];

  assert.throws(
    () => buildResourceAwareBatches(tasks, 3),
    /Missing dependency: billing -> auth/
  );
});

test("throws on dependency cycles", () => {
  const tasks: Task[] = [
    { id: "api", points: 1, resource: "api", deps: ["billing"] },
    { id: "billing", points: 1, resource: "db", deps: ["api"] }
  ];

  assert.throws(
    () => buildResourceAwareBatches(tasks, 3),
    /Dependency cycle detected/
  );
});
