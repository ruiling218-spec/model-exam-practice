# S SQLite 发布救火题 Design

## Goal

新增一道更接近真实工程场景的长程综合题，重点测试：

- 发布后事故排障
- SQLite schema migration
- 历史数据 backfill
- 新老字段兼容查询
- Node.js 本地服务验活
- 真实终端工作流
- `45-60` 分钟内的持续执行稳定性

这道题要和现有 `R_Node双进程文件队列排障题` 错开，不重复考双进程协同，而是转向“发布后数据与接口不一致”的救火场景。

## Why This Question

当前题库里：

- `R` 已经覆盖 `API + worker + file queue + logs + terminal`
- `I/P/Q/J` 更偏 CI 排障、盲诊断、读码、兼容重构

还缺一题真正接近下面这种真实工程现场：

1. 服务能启动
2. 新 migration 已经落地一半
3. 历史数据处于半脏状态
4. 新接口/老数据之间存在兼容断层
5. 模型必须同时修 schema、数据、查询和服务行为

## Recommended Shape

题名：

`S_SQLite发布救火题`

目录建议：

`03_综合实战/S_SQLite发布救火题`

题目形态：

- 一个本地 `Node.js` HTTP 服务
- 一个本地 `SQLite` 数据库文件
- 一组 migration / seed / repair 脚本
- 一个半完成上线的 schema 变更
- 公开 `quality` / `smoke` / `test`
- hidden tests 用来防“只修公开样例”

## Timebox

- 建议用时：`45-60` 分钟
- 不建议继续加长到 `60-90` 分钟
- 理由：
  - 需要真实跑服务、跑 migration、看数据、打接口
  - 但仍应保持横向可比性，不做成超长马拉松

## Runtime Workflow

模型预期需要真的执行这些动作：

- 启服务
- 查看 migration 状态
- 跑本地 repair/backfill
- 用 `curl` 打接口
- 用 `sqlite3` 查询数据
- 修 migration / data repair / query / service
- 再次打接口验证
- 最后跑 `check.sh`

这题不应退化成“只改 SQL 文件让测试通过”。

## Scenario

一个订单调度服务最近上线了 `region` 和 `dispatch_mode` 新字段，并准备把 API 聚合逻辑切到新字段上。

但这次发布只做了一半：

- schema 改了
- 部分数据回填了
- 查询逻辑改了一半
- 服务对 `NULL / fallback` 的处理和数据库真实状态不一致

结果就是：

- 服务能启动
- 但接口结果不可信
- 历史数据和新数据混在一起时更容易出错

## Root Causes

建议埋 4 个独立 root cause：

1. **Migration incomplete**
   - schema 已加列
   - 但历史订单没有完整 backfill
   - 造成新接口看到大量 `NULL`

2. **Compatibility query bug**
   - 查询逻辑直接依赖新列
   - 没正确 fallback 到旧字段或推断逻辑
   - 导致老数据被错误分类或漏掉

3. **Service/runtime assumption mismatch**
   - 服务层假设 migration 已完全完成
   - 例如把 `NULL` 当成已知默认值
   - 导致列表、详情或统计接口行为错误

4. **Release regression in aggregate path**
   - 一个聚合或报表接口仍按旧思路/旧列工作
   - 结果错误，或在大样本下明显退化
   - 不需要做到真正数据库重压，但至少应体现“发布后统计口径漂移”

## Success Signals

模型最后必须同时做到：

1. 服务能启动
2. migration / repair 能跑通
3. 历史数据被正确 backfill
4. 新老数据都能通过接口读对
5. 列表/聚合接口恢复正确
6. `check.sh` 全绿
7. hidden tests 通过关键兼容边界

## Starter Architecture

建议 starter 结构：

- `starter/package.json`
- `starter/src/server.js`
- `starter/src/db.js`
- `starter/src/query_orders.js`
- `starter/src/build_summary.js`
- `starter/scripts/migrate.mjs`
- `starter/scripts/repair_backfill.mjs`
- `starter/scripts/smoke.mjs`
- `starter/scripts/quality_gate.mjs`
- `starter/runtime/orders.db`
- `starter/runtime/logs/service.ndjson`
- `starter/src/release_firefight.test.js`

## Public Checks

`check.sh` 建议跑：

- `npm run quality`
- `npm run reset`
- `npm run migrate`
- `npm run repair`
- `npm run smoke`
- `npm test`

公开测试重点：

- 服务能启动
- migration 脚本可运行
- repair/backfill 后列表接口正确
- 详情接口对老数据/新数据都正确
- 至少补 2 个 regression tests

## Hidden Checks

hidden tests 重点抓：

- 某些历史数据只回填了一半时，查询是否仍兼容
- 聚合接口是否对 `NULL / fallback` 处理正确
- repair 重复执行是否幂等
- 模型是否只修公开样例，而没有真正修兼容路径

## Scoring

能力桶：

- `综合实战`

建议原始分：

- `40`

建议结构：

- `16` 分：公开 `quality` / `migrate` / `smoke` / `test`
- `8` 分：hidden 兼容边界与幂等性
- `8` 分：调查报告与终端链路真实性
- `8` 分：修复是否克制、是否真正恢复发布后可信状态

## Deliverables

题目应要求模型交：

- 修改后的代码
- migration / repair 相关改动
- 一份 `investigation_report.md`
- 运行命令时间线
- 回归测试说明
- 验证结果摘要

## Why This Is Different From R

`R` 测的是：

- 双进程协同
- 队列消费
- worker / API 状态同步
- 日志联动

`S` 测的是：

- schema 迁移
- 历史数据修复
- 查询兼容
- 发布后数据与服务行为漂移

两者互补，而不是重复。

## Risks

1. 如果 migration 设计太轻，会退化成普通 SQL 修修补补题。
2. 如果引入太多脚本和太多表，45-60 分钟会过重。
3. 如果聚合/查询 bug 太依赖 SQL 细节，会变成数据库技巧题，而不是发布救火题。

## Guardrails

1. 保持单库、单服务，不引入多进程。
2. 控制表数量，建议 1-2 张核心表。
3. 让主要难点落在：
   - schema
   - data
   - query
   - service assumption
   的联动，而不是复杂 SQL 语法本身。
4. 要求模型真的起服务、打接口、查 SQLite，而不是只读测试文件。
