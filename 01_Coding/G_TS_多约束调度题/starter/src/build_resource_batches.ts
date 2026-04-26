export type Task = {
  id: string;
  points: number;
  resource: string;
  deps: string[];
};

export function buildResourceAwareBatches(
  tasks: Task[],
  maxBatchPoints: number,
): string[][] {
  // --- Validation ---

  const taskMap = new Map<string, Task>();
  for (const t of tasks) {
    if (taskMap.has(t.id)) {
      throw new Error(`Duplicate task id: ${t.id}`);
    }
    taskMap.set(t.id, t);
  }

  for (const t of tasks) {
    for (const dep of t.deps) {
      if (!taskMap.has(dep)) {
        throw new Error(`Missing dependency: ${t.id} -> ${dep}`);
      }
    }
  }

  // Cycle detection via DFS (3-color)
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map<string, number>();
  for (const t of tasks) color.set(t.id, WHITE);

  const dfs = (id: string): boolean => {
    color.set(id, GRAY);
    const t = taskMap.get(id)!;
    for (const dep of t.deps) {
      const c = color.get(dep)!;
      if (c === GRAY) return true;
      if (c === WHITE && dfs(dep)) return true;
    }
    color.set(id, BLACK);
    return false;
  };

  for (const t of tasks) {
    if (color.get(t.id) === WHITE) {
      if (dfs(t.id)) throw new Error("Dependency cycle detected");
    }
  }

  // --- Scheduling ---

  const completed = new Set<string>();
  const result: string[][] = [];

  while (completed.size < tasks.length) {
    // Snapshot the runnable frontier at batch start (rule 6)
    const runnable: Task[] = [];
    for (const t of tasks) {
      if (completed.has(t.id)) continue;
      if (t.deps.every((d) => completed.has(d))) {
        runnable.push(t);
      }
    }

    // Sort alphabetically (rule 5)
    runnable.sort((a, b) => a.id.localeCompare(b.id));

    const batch: string[] = [];
    let batchPoints = 0;
    const usedResources = new Set<string>();

    for (const t of runnable) {
      // Oversized task: must occupy its own batch (rule 3)
      if (t.points > maxBatchPoints) {
        if (batch.length === 0) {
          batch.push(t.id);
          break; // alone
        }
        // Already have tasks — skip, will be first in next batch
        continue;
      }

      // Check points and resource fit (rules 2, 4)
      if (
        batchPoints + t.points <= maxBatchPoints &&
        !usedResources.has(t.resource)
      ) {
        batch.push(t.id);
        batchPoints += t.points;
        usedResources.add(t.resource);
      }
      // If it doesn't fit, continue scanning (rule 5)
    }

    // Every iteration must schedule at least one task
    if (batch.length === 0) {
      // Should be unreachable: at least the first runnable is schedulable
      // (oversized gets its own batch; non-oversized fits even if alone)
      throw new Error("No tasks could be scheduled in this batch");
    }

    for (const id of batch) {
      completed.add(id);
    }
    result.push(batch);
  }

  return result;
}
