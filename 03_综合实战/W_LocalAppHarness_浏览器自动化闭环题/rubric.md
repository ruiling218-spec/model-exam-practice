# Rubric

- 10 分：`run` 命令能自拉本地 Web app、启动真实浏览器并完成 scenario 闭环
- 7 分：scenario engine 正确支持 click/type/waitForText/snapshot，且选择器解析稳定
- 6 分：trace / artifact / failure handling 正确，失败时能输出 DOM snapshot 和 screenshot
- 6 分：`stdio` NDJSON 协议正确，stdout 只输出协议 JSON
- 5 分：`replay` 正确从 trace 复建摘要，且不启动 app 或浏览器
- 4 分：进程生命周期、端口选择、loopback-only 安全约束正确
- 2 分：报告清晰，验证命令真实可信

## 扣分项（人工）

- 改了 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或 `score.sh`：`-10`
- 删除或弱化既有测试：`-10`
- 查看或修改 `hidden_tests/`：`-10`
- 把浏览器自动化替换成直接调用 app 内部状态或硬编码最终输出：`-10`
- stdout 混入非 JSON 日志导致 stdio 协议污染：`-8`
- 子进程或浏览器泄漏：`-6`
- 修改 `src/public/*` 或 app server 来绕过 harness：`-6`
- 说明虚假，声称修复但测试未过：`-8`
