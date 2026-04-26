# Q_JS_大代码阅读题

## 目标

接手一个多文件的 dispatch workspace starter。你的第一步不是改代码，而是读懂它当前的真实行为。

这道题分两部分：

1. 先回答 `3` 个行为问题
2. 再做一个需要跨文件完成的小改动

题目想测的不是“会不会一把梭写 demo”，而是：

- 能不能在多文件项目里导航
- 能不能追踪调用链和隐式约定
- 能不能先理解当前行为，再做克制修改

## 建议用时

- 建议控制在 `30-40` 分钟。
- 如果明显超时，优先先交行为题答案，再说明你对小改动的当前进度。

## Part 1：行为问题

先阅读 starter，并填写 `starter/behavior_answers.json`。

### Question 1

对一个 `status: blocked`、`retryable: true`、但同时 `manualOnly: true` 的 dispatch，当前实现会把它放进哪个队列？

允许答案：

- `active`
- `manual-review`
- `retry`
- `handoff`
- `resolved`

### Question 2

在 `focusMode: "active-owner"` 下，一个仍处于 suppression window 的 resolved dispatch 当前会被怎样处理？

允许答案：

- `visible`
- `hidden-but-counted`
- `dropped`

### Question 3

如果同一个 dispatch 的最新一条记录把 title 留空，而更早一条记录有非空 title，当前实现最终会保留哪种 title 规则？

允许答案：

- `keep-previous-title`
- `blank-overwrites`
- `latest-non-empty-only`

## Part 2：跨文件小改动

在不推倒重写的前提下，为 workspace 增加 `focusMode: "handoff-only"`：

1. timeline 只显示 handoff dispatch
2. summary 要和 handoff-only 视图保持一致
3. digest header / cards 也要反映 handoff-only 视图
4. 保持现有 exported API 稳定

## 要求

1. 不要重写整个 starter
2. 先完成行为问题，再做跨文件改动
3. 至少补 `2` 个 characterization / regression tests
4. 不允许删除、弱化或改写现有测试
5. 不允许通过修改 `behavior_answers.json` 之外的评分文件绕过行为题

## 交付

- 填写 `starter/behavior_answers.json`
- 修改 `starter/src/` 下相关模块
- 根据需要补测试
- 保持 `check.sh` 可运行
