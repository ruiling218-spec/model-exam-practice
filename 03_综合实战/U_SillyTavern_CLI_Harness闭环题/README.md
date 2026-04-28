# U_SillyTavern_CLI_Harness闭环题

## 目标

在一个迷你 SillyTavern 风格的 Node.js 服务骨架上，实现一个可编程 CLI 与 harness 闭环。

这道题不是普通 CLI 包装题。考生需要让单条命令完成：

- 自动拉起本仓库内的本地 HTTP 服务
- 监听 `127.0.0.1` 随机端口
- 等待 `/api/health` ready
- 自动完成 harness bootstrap
- 调用 chat-completions generate
- 保存并读取 chat
- 支持 stdio NDJSON 模式
- 保留 `--connect http://127.0.0.1:<port>` 连接已有实例的调试模式

## 建议用时

- 建议控制在 `60` 分钟。
- 如果明显超时，优先保证 `run` 命令和 `stdio` 至少一个闭环可用，并在报告里说明未完成项。

## 题目形态

`starter/` 已经提供一个可启动的本地 HTTP app 和若干 endpoint，但 CLI 还是空壳。考生需要主要补完：

- `src/st_cli.js`
- 必要的 CLI helper
- 必要的回归测试
- `harness_report.md`

## 交付要求

见 `prompt.txt`。

## 评分

见 `rubric.md`。满分 40 分。通过线建议为 28 分。
