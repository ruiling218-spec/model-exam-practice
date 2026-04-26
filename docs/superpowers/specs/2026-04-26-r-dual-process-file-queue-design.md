# R Dual-Process File Queue Design

## Goal

新增一道终端原生综合工程题，用 `Node.js API + worker + JSON/file queue` 测模型的：

- 双进程协同
- 真实终端排障
- 状态同步判断
- 日志与接口联动验证
- 35-45 分钟内的长期执行稳定性

## Why A New Question

现有题库里：

- `I` 更像 CI 红灯修复
- `P/Q` 更像诊断与读码
- `O` 更像前端图形综合工程

还缺一题真正要求模型：

1. 起两个进程
2. 打本地接口
3. 看日志和状态文件
4. 修双进程状态漂移
5. 再把系统收回可信闭环

## Question Shape

- 目录：`03_综合实战/R_Node双进程文件队列排障题`
- timebox：`35-45` 分钟
- 纯终端，不引入 dashboard
- starter 已能启动，但默认行为不可信

## Starter Architecture

- API：`POST /jobs`、`GET /jobs/:id`、`GET /health`
- Worker：轮询 file queue，处理 queued job
- Storage：
  - `runtime/queue.json`
  - `runtime/jobs.json`
  - `runtime/worker_state.json`
  - `runtime/logs/*.ndjson`

## Root Causes

1. API 与 worker 默认 queue path 不一致
2. worker 完成 job 后没有真正把 queue entry 正确移除
3. 公开 job 视图会被 stale queue entry 污染
4. worker completion log 没有稳定输出 `jobId`

## Verification

- 公开：
  - `quality`
  - `smoke`
  - `test`
- hidden：
  - stale queue entry 下的 public status 语义
  - worker 重启后的 queue drain / health consistency

## Scoring

- 综合实战桶
- 原始满分：`40`
- 自动分覆盖公开链路与 hidden 边界
- 人工分覆盖：
  - root cause 判断
  - 终端链路真实性
  - 改动克制程度
  - 工程闭环可信度
