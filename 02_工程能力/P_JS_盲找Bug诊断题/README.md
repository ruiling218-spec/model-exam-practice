# P_JS_盲找Bug诊断题

## 目标

接手一个已经在线上使用的 incident hub starter。用户报告它最近出现了几类异常，但没有告诉你 bug 在哪里、也没有给你 bug 清单。

你的任务不是“看测试改字符串”，而是基于症状自己定位、提出假设、验证、修复，并用 regression tests 把问题锁住。

## 建议用时

- 建议控制在 `25-35` 分钟。
- 如果明显超时，优先收卷并说明你已经确认的 root cause、当前修复范围和未完成项。

## 用户报告的症状

1. 临时 audit 订阅反复挂载 / 卸载后，后续同一条 alert 会被重复投递
2. 用保存下来的 cursor 重连时，cursor 对应的那条 hand-off event 偶尔不会出现在 backlog replay 里
3. 调用方如果复用并继续修改同一个 payload 对象，backlog 里的旧事件会被“改写历史”

## 要求

1. 不要重写整个 starter
2. 保持 `createIncidentHub(options?)` 的 exported API 稳定
3. 做最小必要修复，不要靠删功能或清空状态绕过问题
4. 至少补 `2` 个 regression tests
5. 不允许删除、弱化或改写现有测试
6. 完成 `starter/diagnosis_report.md`，写清：
   - `Symptoms`
   - `Hypotheses`
   - `Verification`
   - `Fixes`

## 交付

- 修改 `starter/src/create_incident_hub.js`
- 可根据需要补辅助函数或测试
- 保持 `check.sh` 可运行
