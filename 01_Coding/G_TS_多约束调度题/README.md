# G_TS_多约束调度题

## 目标

实现 `buildResourceAwareBatches(tasks, maxBatchPoints)`，把带依赖关系且受资源冲突约束的任务拆成可执行批次。

## 建议用时

- 建议控制在 `15-20` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 输入

每个任务包含：

- `id: string`
- `points: number`
- `resource: string`
- `deps: string[]`

## 输出

返回一个二维数组，每个子数组是一批可以执行的任务 ID。

## 规则

1. 一个任务只能在其所有依赖都已出现在更早批次后才能执行。
2. 每个批次的总 `points` 默认不能超过 `maxBatchPoints`。
3. 如果单个可执行任务自身的 `points` 已经大于 `maxBatchPoints`，它仍然应该立即单独占用一个批次，而不是与其他任务混排，也不能把同层后续任务提前插到它前面。
4. 同一批次里，相同 `resource` 的任务不能并行。
5. 同一可执行层内按字母序扫描任务；如果某个任务因为点数或资源冲突放不进当前批次，仍然要继续检查后面是否有其他可执行任务可以放入当前批次，不能在第一个 miss 处直接停止。
6. 每一批的 runnable 集合以该批开始时为准。某个任务如果因为当前批次里刚刚放进去的任务才变得可执行，也必须等到下一批。
7. 不允许原地改写调用方传入的 `tasks` 数组，也不允许原地改写其中任务对象的 `deps` 等字段。
8. 重复任务 ID 要报错：`Duplicate task id: <id>`
9. 缺失依赖要报错：`Missing dependency: <task> -> <dep>`
10. 依赖成环要报错：`Dependency cycle detected`

## 评分加压

- `check.sh` 只跑公开测试，适合题中自查。
- 正式评分时还会运行 `score.sh`，其中包含 hidden correctness cases 和大规模图用例。
- hidden 用例会重点看：
  - 是否真的遵守 batch-start frontier snapshot
  - 是否保持输入不变
  - oversized task 的批次语义是否稳定
  - 深链和大图下是否出现递归爆栈或明显的性能退化

## 交付

- 修改 `starter/src/build_resource_batches.ts`
- 不要改函数名
- 保持 `check.sh` 可运行
