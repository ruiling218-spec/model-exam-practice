# W_LocalAppHarness_浏览器自动化闭环题

## 目标

在一个已能运行的本地 Web app 上，实现一个可编程浏览器 harness CLI。

这道题不是普通 Playwright 脚本题。考生需要让单条命令完成：

- 自动拉起本仓库内的本地 Web app
- 监听 `127.0.0.1` 随机端口
- 使用真实浏览器上下文执行 scenario
- 维护 step trace、DOM snapshot、失败 artifact
- 支持 stdio NDJSON 协议
- 支持 replay 已生成 trace，且 replay 不能重新启动浏览器或服务

## 建议用时

- 建议控制在 `60` 分钟。
- 如果明显超时，优先保证 `run` 命令闭环可用，并在报告里说明 `stdio` / `replay` / artifact 的未完成项。

## 题目形态

`starter/` 已经提供一个可运行的本地 checkout Web app、scenario 示例和测试骨架，但 `src/harness_cli.js` 还是空壳。考生需要主要补完：

- `src/harness_cli.js`
- 必要的 CLI helper
- 必要的回归测试
- `harness_report.md`

## 交付要求

见 `prompt.txt`。

## 评分

见 `rubric.md`。满分 40 分。通过线建议为 28 分。
