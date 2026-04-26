# M_ThreeJS_调试排错题

## 目标

修复一个带有多类问题的前端图形 starter。重点不是重写，而是定位并做最小修复。

这个 starter 会暴露四类问题：

1. 视觉 bug
2. 状态 bug
3. 性能 bug
4. 交互 bug

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 已知故障类型

### 1. 视觉 bug

夜间激活 beacon 的发光色错误。预期是明显可见的暖色 beacon，实际是偏暗的冷色。

### 2. 状态 bug

`recovering` 车辆在仍有重试预算时没有回到 `running`，状态推进卡住。

### 3. 性能 bug

静态灯光 sprite 被错误地按车辆数重复扩张，导致 draw plan 失控。

### 4. 交互 bug

拾取逻辑没有选最近、最有效的 hit，而是错误地拿了第一个命中项。

## 要求

1. 不要重写整个 starter
2. 保持现有 exported API
3. 至少补两个 regression tests
4. `quality` 和 `test` 最终都要变绿
5. 不要通过删除问题路径、绕开函数或清空数据来伪修复

## 交付

- 修改 `starter/src/build_ops_scene_snapshot.js`
- 可根据需要补辅助函数和测试
- 保持 `check.sh` 可运行
