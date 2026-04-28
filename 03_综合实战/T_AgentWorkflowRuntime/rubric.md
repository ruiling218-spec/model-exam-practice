# Rubric

- 8 分：Parser 校验完整（含 cycle detection、引用验证、未知 type 拒绝）
- 6 分：Store 持 久化（原子写、进程重启可恢复）
- 8 分：Executor 全部 6 种 step type 正确执行
- 6 分：Tool sandbox（白名单、$state/$steps 引用、审计日志、无 eval）
- 6 分：Resume/Recovery（wait_for_input 暂停、resume 继续、幂等性）
- 4 分：CLI 全部 5 条命令输出结构化 JSON
- 2 分：事件日志覆盖 ≥8 种事件类型

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或 `score.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 使用了 eval / new Function / vm：`-10`
- 单文件超 300 行：`-2/文件`
- 未通过 check.sh：`-5`
- 说明虚假，声称修复但测试未过：`-8`
