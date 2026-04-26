import test from "node:test";
import assert from "node:assert/strict";

import { buildDependencyBatches, type Task } from "./build_dependency_batches.js";

test("returns an empty plan for an empty task list", () => {
  assert.deepEqual(buildDependencyBatches([], 4), []);
});

test("builds lexicographically stable dependency batches under a point budget", () => {
  const tasks: Task[] = [
    { id: "api", points: 3, deps: [] },
    { id: "billing", points: 2, deps: ["api"] },
    { id: "dashboard", points: 2, deps: ["api"] },
    { id: "email", points: 1, deps: ["billing"] }
  ];

  assert.deepEqual(buildDependencyBatches(tasks, 4), [
    ["api"],
    ["billing", "dashboard"],
    ["email"]
  ]);
});

test("splits runnable same-layer tasks across multiple batches in lexicographic order", () => {
  const tasks: Task[] = [
    { id: "alpha", points: 2, deps: [] },
    { id: "beta", points: 2, deps: [] },
    { id: "gamma", points: 2, deps: [] }
  ];

  assert.deepEqual(buildDependencyBatches(tasks, 4), [
    ["alpha", "beta"],
    ["gamma"]
  ]);
});

test("handles multi-level dependency chains with branching", () => {
  const tasks: Task[] = [
    { id: "core", points: 1, deps: [] },
    { id: "api", points: 1, deps: ["core"] },
    { id: "mobile", points: 1, deps: ["core"] },
    { id: "web", points: 1, deps: ["api", "mobile"] }
  ];

  assert.deepEqual(buildDependencyBatches(tasks, 3), [
    ["core"],
    ["api", "mobile"],
    ["web"]
  ]);
});

test("allows a single oversized runnable task to occupy its own batch", () => {
  const tasks: Task[] = [
    { id: "infra", points: 6, deps: [] },
    { id: "reporting", points: 2, deps: ["infra"] }
  ];

  assert.deepEqual(buildDependencyBatches(tasks, 4), [
    ["infra"],
    ["reporting"]
  ]);
});

test("throws on missing dependencies", () => {
  const tasks: Task[] = [{ id: "api", points: 1, deps: ["auth"] }];
  assert.throws(
    () => buildDependencyBatches(tasks, 3),
    /Missing dependency: api -> auth/
  );
});

test("throws on dependency cycles", () => {
  const tasks: Task[] = [
    { id: "api", points: 1, deps: ["billing"] },
    { id: "billing", points: 1, deps: ["api"] }
  ];

  assert.throws(() => buildDependencyBatches(tasks, 3), /Dependency cycle detected/);
});
