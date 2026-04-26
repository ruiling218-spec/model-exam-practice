export type Task = {
  id: string;
  points: number;
  deps: string[];
};

export function buildDependencyBatches(
  _tasks: Task[],
  _maxBatchPoints: number,
): string[][] {
  throw new Error("TODO: implement buildDependencyBatches");
}
