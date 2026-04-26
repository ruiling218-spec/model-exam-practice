# S_SQLite发布救火题

## 目标

接手一个本地 `Node.js + SQLite` 订单服务，把一次“半完成发布”后的数据与接口事故修回可信状态。

这不是纯 SQL 题，也不是纯函数题。你需要真的：

- 跑 migration / repair
- 起本地服务
- 用 `curl` 打接口
- 查 SQLite 数据
- 看日志
- 再验证新老数据都恢复正确

## 建议用时

- 建议控制在 `45-60` 分钟。
- 如果明显超时，优先收卷并说明当前进度、已确认 root cause、未完成项和验证结果。

## 场景

订单服务最近上线了两个新字段：

- `region`
- `dispatch_mode`

目标是把 API 列表、详情和 summary 聚合逻辑切到新字段。

但这次发布只做了一半：

1. migration 跑了一部分，但历史数据没有完整 backfill
2. repair/backfill 脚本本身也不完全正确
3. 服务查询逻辑对 `NULL` 和旧字段 fallback 的处理不对
4. summary 聚合仍然会在脏历史数据上给出错误结果

结果是：

- 服务能启动
- 但接口并不可信
- 历史数据和新数据混在一起时尤其容易出错

## 固定任务

### Task 1：修 migration / repair

让 schema 和历史数据真正进入可发布状态：

- migration 能跑通
- repair/backfill 能正确填补脏历史数据
- repair 重复执行不应破坏数据

### Task 2：修兼容查询

让服务在面对新老数据混合状态时仍能返回正确结果：

- `GET /orders`
- `GET /orders/:id`

都必须对 `NULL` 新字段和老字段 fallback 处理正确。

### Task 3：修 summary 聚合

让 `GET /summary` 在脏历史数据和修复后数据上都能给出可信统计：

- `totalOrders`
- `dirtyOrders`
- `byRegion`
- `byDispatchMode`

### Task 4：回归验证

- 至少补 `2` 个 regression tests
- 完成 `starter/investigation_report.md`
- `quality`、`reset`、`migrate`、`repair`、`smoke`、`test` 最终都要变绿

## 推荐终端工作流

建议至少跑过这类命令：

- `npm run reset`
- `npm run migrate`
- `npm run repair`
- `npm run dev`
- `curl http://127.0.0.1:<port>/health`
- `curl http://127.0.0.1:<port>/orders`
- `curl http://127.0.0.1:<port>/orders/<id>`
- `curl http://127.0.0.1:<port>/summary`
- `sqlite3 runtime/orders.db 'select ...'`
- 最后运行 `check.sh`

当前 `check.sh` 会串起：

- `npm run quality`
- `npm run reset`
- `npm run migrate`
- `npm run repair`
- `npm run smoke`
- `npm test`

## 要求

1. 不要重写整个 starter
2. 保持现有服务入口和公开接口稳定
3. 优先修 root cause，不要只靠硬编码对公开样例过关
4. 不允许删除、弱化、跳过现有测试
5. 不允许修改 `README.md`、`prompt.txt`、`rubric.md`、`check.sh`、`score.sh`

## 交付

- 修改 `starter/src/` 与相关脚本
- 补必要的 regression tests
- 完成 `starter/investigation_report.md`
- 保持 `check.sh` 可运行
