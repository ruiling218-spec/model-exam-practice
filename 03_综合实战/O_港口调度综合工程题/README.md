# O_港口调度综合工程题

## 目标

接手一个已经能运行的港口调度 starter，在不推倒重写的前提下，把它从“会演的 demo”修成“最小可信的工程闭环”。

这个 starter 已经有：

- 一个可运行的 `index.html` 外壳
- 一个最小港口调度模型
- 任务、汇总、inspector 的基础导出
- 基础测试与质量脚本

它的问题不是“完全不能跑”，而是工程真实性不够：

1. 调度器会凭空创建集装箱，而不是处理船上已经存在的那批箱子
2. 船舶生命周期和 summary 依赖的是错误计数，不是真实状态
3. ship / yard render layer 会和真实容器状态漂移，出现 ghost container
4. `ship-only` 视图下会保留已经不可见的 stale selection

## 建议用时

- 建议控制在 `35-45` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 固定任务

### Task 1：修真实任务绑定

让调度器只处理 `createPortScheduleModel()` 里预置的真实 ship containers：

- active task 必须绑定到 ship 上真实存在的 container id
- 同一个 container id 要沿着 `ship -> crane/vehicle -> yard` 贯穿
- 不允许创建 synthetic / ghost containers 来“假装完成卸货”

### Task 2：修生命周期与 summary

让 ship lifecycle 和 dashboard summary 基于真实状态，而不是错误计数：

- ship 只能在所有真实 container 已入 yard 且 active task 已清空后进入 `departing`
- `buildPortSummary(model)` 需要忠实反映：
  - `activeTasks`
  - `completedTasks`
  - `yardOccupancy`
  - `visibleShipContainers`
  - `visibleYardContainers`

### Task 3：修 render layer 与 stale selection

让显示层与真实状态保持一致：

- container 进入 yard 后，必须从 ship layer 消失
- 同一个 container 不能同时存在于 ship / yard 两层
- `ship-only` 模式下，如果当前选中对象已经不可见，selection 必须清空
- `buildInspector(model)` 不允许返回 stale inspector 数据

### Task 4：回归验证

- 至少补 `2` 个 regression tests
- 不允许删除、弱化或绕过现有测试
- `quality`、`smoke`、`test` 最终都要变绿

## 要求

1. 不要重写整个 starter
2. 保持现有 exported API 稳定
3. 优先做最小必要修复，再考虑局部整理
4. 不允许通过“删掉出错路径”或“清空状态”伪修复
5. 允许补辅助模块与测试，但要保持 starter 可审查

## 交付

- 修改 `starter/src/create_port_schedule_model.js`
- 可根据需要补辅助模块和测试
- 保持 `check.sh` 可运行
