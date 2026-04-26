# A_TS_实现题

## 目标

实现 `buildDependencyBatches(tasks, maxBatchPoints)`，把带依赖关系的任务拆成可执行批次。

## 建议用时

- 建议控制在 `15-20` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 输入

每个任务包含：

- `id: string`
- `points: number`
- `deps: string[]`

## 输出

返回一个二维数组，每个子数组是一批可以执行的任务 ID。

## 规则

1. 一个任务只能在其所有依赖都已出现在更早批次后才能执行。
2. 每个批次的总 `points` 默认不能超过 `maxBatchPoints`。
3. 如果单个可执行任务自身的 `points` 已经大于 `maxBatchPoints`，它仍然应该单独占用一个批次，而不是报错、丢弃或卡死调度。
4. 同一可执行层内按字母序稳定输出。
5. 缺失依赖时报错：`Missing dependency: <task> -> <dep>`
6. 依赖成环时报错：`Dependency cycle detected`

## 交付

- 修改 `starter/src/build_dependency_batches.ts`
- 不要改函数名
- 保持 `check.sh` 可运行
