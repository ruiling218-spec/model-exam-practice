# Answer Format

1. 先写命令时间线
2. 再写 symptom -> root cause mapping
3. 再写 migration / repair / query / summary 的关键改动
4. 最后写验证结果与剩余风险

必须明确提到：

- 实际跑了哪些脚本和接口命令
- 看到了哪些 SQLite 数据和日志线索
- 如何保证 repair/backfill 可重复执行
