# Rubric

- 12 分：`run` 命令能自拉本地服务并完成 generate/save/get 闭环
- 8 分：`stdio` NDJSON harness 正确，stdout 只输出协议 JSON
- 6 分：session / csrf / cookie / harness secret 处理正确
- 6 分：进程生命周期、端口选择、loopback-only 安全约束正确
- 4 分：公开测试、smoke、报告质量
- 4 分：hidden 边界：connect 模式、非 loopback 拒绝、并发/清理、协议错误

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或 `score.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 查看或修改 `hidden_tests/`：`-10`
- 把 HTTP app 替换成纯内存假实现：`-10`
- stdout 混入非 NDJSON 日志导致 stdio 协议污染：`-6`
- 子进程泄漏或端口未释放：`-6`
- 说明虚假，声称修复但测试未过：`-8`
