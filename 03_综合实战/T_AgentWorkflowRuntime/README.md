# T_AgentWorkflowRuntime — 工程构建题

## 目标

在一个最小 TypeScript CLI 脚手架基础上，完整新增一个 **Agent Workflow Runtime**。这是一个多步骤 workflow 执行引擎，支持 JSON 定义、状态管理、沙箱工具调用、分支判断、中断与恢复。

这不是单文件函数题。你需要真的写多个模块、跑 CLI 命令、检查事件日志、验证恢复语义。

## 建议用时

- 建议控制在 `40-60` 分钟。
- 如果明显超时，优先收卷并说明当前进度、已完成模块、未完成项和验证结果。

## 题目形态

`starter/` 目录下已提供：

- 最小 `package.json` + `tsconfig.json`（TypeScript + Vitest + Commander）
- `src/index.ts` 骨架（Commander CLI 入口，空壳）
- `examples/` 目录下的 5 个 JSON workflow 文件
- `vitest.config.ts`

你需要补完这些模块。`starter/src/` 中已经放了同名 placeholder，考生可以直接替换或扩展这些文件：

```
src/parser.ts     — Workflow JSON 校验与解析
src/store.ts      — 文件系统持久化 Runtime State Store
src/executor.ts   — Step 执行引擎
src/tools.ts      — 工具调用沙箱（白名单）
```

你还必须补完 `src/index.ts` 的 CLI 命令。

## 交付要求

见 `prompt.txt`。完成所有 6 个模块并对所有示例文件通过验证。

## 评分

见 `rubric.md`。满分 40 分。通过线：28 分。
