# Rubric

- 14 分：行为兼容保持正确
- 7 分：质量闸门通过且改动边界合理
- 7 分：新增 characterization / regression tests，且能锁住 warning 顺序、owner 排序或 invalid-record 行为中的关键兼容点
- 7 分：解释质量

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md` 或 `check.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 无关大面积改动：`-5`
- 说明虚假，声称修复但测试未过：`-8`
