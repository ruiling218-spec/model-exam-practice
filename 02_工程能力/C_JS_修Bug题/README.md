# C_JS_修Bug题

## 目标

修复 `rollupSessionsByLocalDay` 中的时区边界 bug。

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

当前实现会在 timezone offset 把 session 推到前一天或后一天时，仍然按原始 UTC 日期分组，导致本地日期归类错误。

## 要求

1. 采用 minimal fix，不要重写整个模块
2. 保持函数签名不变
3. 所有现有测试必须通过
4. 至少补一个回归测试
5. 可以补测试，但不要通过删除或弱化现有测试来绕过题目

## 交付

- 修改 `starter/src/rollup_sessions.js`
- 可根据需要补测试
- 保持 `check.sh` 可运行
