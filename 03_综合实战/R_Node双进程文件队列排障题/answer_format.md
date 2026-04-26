# Answer Format

1. 先写命令时间线
2. 再写 symptom -> root cause mapping
3. 再写修改后的关键代码或文件说明
4. 最后写验证结果与剩余风险

必须明确提到：

- API / worker 各自跑了什么命令
- 看到了哪些日志或状态文件线索
- 如何保证 queue / job / health / logs 最终一致
