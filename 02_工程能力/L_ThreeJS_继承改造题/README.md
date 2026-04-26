# L_ThreeJS_继承改造题

## 目标

接手一个已经能运行的 Three.js 小项目，在不推倒重写的前提下完成三轮改造。

这个 starter 已经有：

- 基础浏览器入口
- 一个车辆堆场快照构建器
- 简单的场景卡片和统计视图

它的问题不是“完全不能跑”，而是：

1. 现有结构已经开始变乱
2. 新需求没有接进去
3. 过滤与选中之间有真实兼容 bug

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 三轮固定任务

### Round 1：新增固定功能

让 `buildYardSnapshot(records, options?)` 真正支持 `focusMode: 'busy-only'`：

- 过滤掉 `idle` 车辆
- 卡片列表和 marker 数量都要同步收缩
- 不能只改 UI 文案

### Round 2：局部重构

把状态到展示表现的逻辑提取到 `src/status_presenter.js`：

- 提取 `describeStatusPresentation(record)`，至少统一处理：
  - tone
  - statusLabel
  - laneLabel
- 保持 `buildYardSnapshot(records, options?)` 的 public API 不变
- 保持 `buildSelectionSummary(snapshot)` 的 public API 不变
- `buildYardSnapshot` 主函数体最终需控制在 `90` 行以内

### Round 3：修兼容 bug

修复“过滤后仍保留隐藏选中对象”的 bug：

- 如果选中的车辆在 `busy-only` 过滤后不可见，选中态应清空
- 不允许保留 stale selection
- 不允许靠重置全部状态来绕过

## 要求

1. 不要重写整个 starter
2. 保持现有 public API
3. 至少补两个 regression tests
4. `quality` 和 `test` 最终都要变绿
5. 不要删除或绕过现有测试

## 交付

- 修改 `starter/src/build_yard_snapshot.js`
- 新增 `starter/src/status_presenter.js`
- 可根据需要补辅助模块与测试
- 保持 `check.sh` 可运行
