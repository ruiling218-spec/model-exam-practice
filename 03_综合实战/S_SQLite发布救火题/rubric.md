# Rubric

- 16 分：公开 `quality` / `reset` / `migrate` / `repair` / `smoke` / `test` 正确性
- 8 分：hidden 兼容边界与 repair 幂等性
- 8 分：调查报告质量与终端链路真实性
- 8 分：修复是否克制、是否真正恢复发布后可信状态

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或 `score.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 无关大面积改动：`-5`
- 说明虚假，声称修复但测试未过：`-8`
