# N_模拟器控制台题

## 目标

基于一个已经存在的独立模拟器 starter，补上一套真正能用的前端控制台，而不是只做几个参数 slider。

starter 已经有：

- 基础模拟状态
- 事件流
- 历史 ticks
- 性能指标

但控制台模型过于简陋，还不足以支持调试、筛选、回放和性能观察。

## 建议用时

- 建议控制在 `25-35` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 固定任务

1. 为事件日志加上筛选能力：
   - `severityFilter`
   - `entityTypeFilter`
2. 为当前选中实体补完整 inspector 卡片：
   - `id`
   - `label`
   - `type`
   - `status`
   - `lastEventTick`
   - `statusTone`
   - `inspectorSummary`
3. 让 replay 窗口真正支持：
   - `cursorTick`
   - `windowSize`
4. 为 performance panel 补齐：
   - `fps`
   - `activeEntities`
   - `updateCostMs`

## 要求

1. 不要重写 starter
2. 保持现有 exported API 稳定
3. 至少补两个 regression tests
4. `quality` 和 `test` 最终都要变绿
5. 不能把 UI 需求偷偷退化成纯文本拼接

## 交付

- 修改 `starter/src/create_control_console_model.js`
- 可根据需要补辅助模块和测试
- 保持 `check.sh` 可运行
