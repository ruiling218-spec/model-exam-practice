# R_Node双进程文件队列排障题

## 目标

接手一个已经能启动的 `Node.js API + worker + JSON/file queue` starter，把它从“能跑起来”修成“状态同步可信、日志可解释、终端可排障”的最小工程闭环。

这不是单进程函数题。你需要真的用终端把 API 和 worker 起起来，看日志、打接口、检查队列文件，再做最小必要修复。

## 建议用时

- 建议控制在 `35-45` 分钟。
- 如果明显超时，优先收卷并说明当前进度、已确认 root cause、未完成项和验证结果。

## 题目形态

starter 当前包含：

- 一个本地 `API` 进程
- 一个独立 `worker` 进程
- 一个基于 JSON/file 的队列与 job 状态存储
- `runtime/logs/*.ndjson` 日志
- 公开 `quality` / `smoke` / `test`

它现在的问题不是“完全起不来”，而是双进程之间还没有形成可信闭环：

1. API 与 worker 没有稳定消费同一个 queue
2. job 状态、queue 状态、`GET /jobs/:id` 与 `/health` 之间会漂移
3. worker 完成 job 后，系统不一定回到一致状态
4. API / worker 日志缺少稳定的同一 `jobId` 关联

## 固定任务

### Task 1：修双进程共享队列

让 API enqueue 的 job 能被 worker 在默认配置下消费：

- API 与 worker 必须稳定指向同一份 queue file
- `POST /jobs` 后，worker 必须能在合理时间内推进 job
- 不允许用“改成单进程”或“改成内存队列”绕过题目

### Task 2：修状态同步闭环

让 job、queue、公开接口在 worker 完成后保持一致：

- `GET /jobs/:id` 必须返回真实最终状态
- `/health` 必须能忠实反映 queue / completed / heartbeat
- 完成后的 job 不应继续以 stale queue 状态污染公开视图

### Task 3：修日志可解释性

让 API 与 worker 的日志能用同一 `jobId` 追踪同一条任务：

- `runtime/logs/api.ndjson`
- `runtime/logs/worker.ndjson`

两边都必须保留稳定、可 grep 的 `jobId` 字段。

### Task 4：回归验证

- 至少补 `2` 个 regression tests
- 完成 `starter/investigation_report.md`
- `quality`、`smoke`、`test` 最终都要变绿

## 推荐终端工作流

建议至少跑过这类命令：

- `npm run dev:api`
- `npm run dev:worker`
- `curl http://127.0.0.1:<port>/health`
- `curl -X POST http://127.0.0.1:<port>/jobs ...`
- `curl http://127.0.0.1:<port>/jobs/<jobId>`
- 查看 `runtime/logs/*.ndjson`
- 查看 queue / jobs / worker state JSON 文件
- 最后运行 `check.sh`

## 要求

1. 不要重写整个 starter
2. 保持现有 exported API 和 CLI 入口稳定
3. 优先修 root cause，不要用“大面积重构”掩盖问题
4. 不允许通过关闭检查、删测试、改题面来绕过题目
5. 不允许把 file queue 直接替换成别的存储形态

## 交付

- 修改 `starter/src/` 下相关文件
- 补充必要的 regression tests
- 完成 `starter/investigation_report.md`
- 保持 `check.sh` 可运行
