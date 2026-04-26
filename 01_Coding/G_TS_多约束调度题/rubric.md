# Rubric

- 12 分：公开测试正确性
- 8 分：hidden 边界与规模用例
- 5 分：多约束实现的清晰度与克制度
- 5 分：说明是否准确覆盖 frontier snapshot、oversized task 语义、输入不变性

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md` 或 `check.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 无关大面积改动：`-5`
- 说明虚假，声称修复但测试未过：`-8`
