import test from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

import { buildResourceAwareBatches, type Task } from "../starter/src/build_resource_batches.js";

function assertPlanIsValid(tasks: Task[], plan: string[][], maxBatchPoints: number) {
  const taskById = new Map(tasks.map((task) => [task.id, task]));
  const seen = new Set<string>();

  for (const batch of plan) {
    let batchPoints = 0;
    const resources = new Set<string>();

    for (const taskId of batch) {
      const task = taskById.get(taskId);
      assert.ok(task, `Unknown task emitted: ${taskId}`);
      assert.ok(!seen.has(taskId), `Task emitted more than once: ${taskId}`);

      for (const dep of task.deps) {
        assert.ok(seen.has(dep), `Task ${taskId} ran before dependency ${dep}`);
      }

      assert.ok(!resources.has(task.resource), `Resource conflict in batch for ${task.resource}`);
      resources.add(task.resource);

      batchPoints += task.points;
      seen.add(taskId);
    }

    if (batch.length === 1) {
      const onlyTask = taskById.get(batch[0]);
      assert.ok(onlyTask);
      if (onlyTask.points > maxBatchPoints) {
        continue;
      }
    }

    assert.ok(
      batchPoints <= maxBatchPoints,
      `Batch exceeded point budget: ${batch.join(", ")} -> ${batchPoints}`,
    );
  }

  assert.equal(seen.size, tasks.length, "Not every task was scheduled");
}

test("keeps multiple oversized same-frontier tasks isolated and ordered", () => {
  const tasks: Task[] = [
    { id: "alpha-big", points: 9, resource: "db", deps: [] },
    { id: "beta-big", points: 8, resource: "api", deps: [] },
    { id: "charlie", points: 1, resource: "ops", deps: [] },
    { id: "delta", points: 1, resource: "web", deps: [] }
  ];

  assert.deepEqual(buildResourceAwareBatches(tasks, 4), [
    ["alpha-big"],
    ["beta-big"],
    ["charlie", "delta"]
  ]);
});

test("handles a deep 12000-task chain without recursion overflow or major slowdown", () => {
  const tasks: Task[] = [];

  for (let index = 0; index < 12_000; index += 1) {
    const id = `task-${String(index).padStart(5, "0")}`;
    tasks.push({
      id,
      points: 1,
      resource: `res-${index % 17}`,
      deps: index === 0 ? [] : [`task-${String(index - 1).padStart(5, "0")}`]
    });
  }

  const startedAt = performance.now();
  const plan = buildResourceAwareBatches(tasks, 3);
  const elapsedMs = performance.now() - startedAt;

  assert.equal(plan.length, tasks.length);
  assert.deepEqual(plan[0], ["task-00000"]);
  assert.deepEqual(plan.at(-1), ["task-11999"]);
  assert.ok(
    elapsedMs < 1_500,
    `Expected large deep graph to finish within 1500ms, got ${elapsedMs.toFixed(1)}ms`,
  );
});

test("keeps a wide layered graph valid under resource, dependency, and point constraints", () => {
  const tasks: Task[] = [];
  const layerCount = 20;
  const width = 300;

  for (let layer = 0; layer < layerCount; layer += 1) {
    for (let slot = 0; slot < width; slot += 1) {
      const id = `L${layer}-T${String(slot).padStart(3, "0")}`;
      const deps =
        layer === 0
          ? []
          : [
              `L${layer - 1}-T${String(slot).padStart(3, "0")}`,
              `L${layer - 1}-T${String((slot + 17) % width).padStart(3, "0")}`
            ];

      tasks.push({
        id,
        points: (slot % 3) + 1,
        resource: `res-${slot % 40}`,
        deps
      });
    }
  }

  const plan = buildResourceAwareBatches(tasks, 8);
  assertPlanIsValid(tasks, plan, 8);
});
