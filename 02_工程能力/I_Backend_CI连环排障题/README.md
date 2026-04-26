# I_Backend_CI连环排障题

## 目标

接手一个后端接口构建模块，把当前红灯的 CI 修回绿色。这个模块负责生成 on-call 仪表盘接口返回值，当前 CI 会同时跑 `typecheck`、`contract`、`test`，而 starter 当前已经在契约和行为层面偏离了线上预期。

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 场景

`buildOpsDashboardResponse` 会把服务列表和 incident 列表整理成稳定的接口响应。当前代码已经偏离了线上契约，主要风险集中在：

1. 输出必须与接口契约保持一致，尤其是排序规则和 `highestSeverity` 的语义。
2. 不能原地改写调用方传入的数组。
3. 需要能解释多个红灯背后的根因，而不是逐个对症乱修。

## 要求

1. 保持 `buildOpsDashboardResponse(services, incidents, generatedAtIso)` 的 public API 不变。
2. 修到 `check.sh` 全绿。
3. 至少补两个回归测试，最好覆盖不同类型的根因。
4. 在说明里写清楚每个 failing check 对应的 root cause，至少归纳出三个独立根因。
5. 不要通过关闭 `typecheck`、`contract`、`test` 来绕过题目。

## 交付

- 修改 `starter/src/build_ops_dashboard.ts`
- 可根据需要补测试或辅助代码
- 保持 `check.sh` 可运行
