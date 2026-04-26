# PR 题库更新记录

## 当前状态

- 日期：`2026-04-26`
- 当前工作目录：`/Users/guoruiling/Desktop/模型考试实战`
- 现状：这个目录现在已经初始化为本地 git 仓库。
- 当前分支：`main`
- 当前首个提交：`5c73b15`
- 当前首个提交说明：`chore: initialize model exam question bank`
- 当前远端仓库：`https://github.com/ruiling218-spec/model-exam-practice`
- 当前远端归属：`ruiling218-spec/model-exam-practice`
- 远端可见性：`public`
- 约定：以后题库新增内容默认继续提到这个 GitHub 仓库。
- 用途：持续记录“下一次要提进 PR 的题库改动”；后续接上远端仓库后，按这份清单继续提。

## 提 PR 原则

- 这里只记录**题库本身**的改动。
- 不把本地运行产物、临时文件、模型作答目录一起提上去。
- 新增题目、评分规则、公开/隐藏检查、元测试变更，都继续追加到本文件。

## 已登记：题库 PR 批次 001

建议标题：

`题库扩充与重标定：补齐盲诊断/大代码阅读/终端原生综合题`

建议 branch 名：

`feature/question-bank-expansion-pqrs`

建议范围：

### 1. 评分与总说明重标定

- 更新 [开始考试.md](/Users/guoruiling/Desktop/模型考试实战/00_考试说明/开始考试.md)
- 更新 [评分规则.md](/Users/guoruiling/Desktop/模型考试实战/00_考试说明/评分规则.md)
- 更新 [如何给别的模型出题.md](/Users/guoruiling/Desktop/模型考试实战/00_考试说明/如何给别的模型出题.md)

核心点：

- 能力桶调整为 `Coding 25 / 工程能力 35 / 综合实战 40`
- 明确 `P/Q/R/S` 这类高压题的定位
- 明确不同综合题的推荐 timebox

### 2. 新增高价值工程题

- 新增 [P_JS_盲找Bug诊断题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/P_JS_盲找Bug诊断题)
- 新增 [Q_JS_大代码阅读题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/Q_JS_大代码阅读题)

核心点：

- `P`：补齐“盲找 bug / 自主诊断”能力维度
- `Q`：补齐“多文件读码 / 跨文件理解 / 小范围一致性修改”能力维度

### 3. 新增终端原生综合工程题

- 新增 [R_Node双进程文件队列排障题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/R_Node双进程文件队列排障题)
- 新增 [S_SQLite发布救火题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/S_SQLite发布救火题)

核心点：

- `R`：`API + worker + file queue` 双进程协同、日志排障、长期执行
- `S`：`SQLite migration + backfill + 兼容查询 + 本地服务验活` 的发布救火题

### 4. 前端专项附加卷重构

- 新增/整理 [K_港口调度单文件题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题)
- 新增/整理 [L_ThreeJS_继承改造题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/L_ThreeJS_继承改造题)
- 新增/整理 [M_ThreeJS_调试排错题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/M_ThreeJS_调试排错题)
- 新增/整理 [N_模拟器控制台题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/N_模拟器控制台题)
- 新增/整理 [O_港口调度综合工程题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/O_港口调度综合工程题)

核心点：

- 压缩重复 Three.js 场景题
- 补 starter、rubric、check、hidden/score 入口
- 把前端专项和综合工程题分层

### 5. 检查链路与防刷分增强

涉及目录：

- [G_TS_多约束调度题](/Users/guoruiling/Desktop/模型考试实战/01_Coding/G_TS_多约束调度题)
- [I_Backend_CI连环排障题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/I_Backend_CI连环排障题)
- [O_港口调度综合工程题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/O_港口调度综合工程题)
- [P_JS_盲找Bug诊断题](/Users/guoruiling/Desktop/模型考试实战/02_工程能力/P_JS_盲找Bug诊断题)
- [R_Node双进程文件队列排障题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/R_Node双进程文件队列排障题)
- [S_SQLite发布救火题](/Users/guoruiling/Desktop/模型考试实战/03_综合实战/S_SQLite发布救火题)

核心点：

- 新增或补齐 `score.sh`
- 新增 `hidden_tests`
- 在 rubric 中统一加入 `扣分项（人工）`
- 让题目更难被“只看公开测试”刷过去

### 6. 元测试与题库结构校验

涉及目录：

- [99_评分工具/tests](/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests)

核心点：

- 补 `P/Q/R/S` 等新题元测试
- 更新 root layout 与 shared assets 校验
- 保证题库说明、评分规则、目录结构和题目录一致

## 暂不建议并入题库 PR 的内容

- [codex评分DeepSeekv4.md](/Users/guoruiling/Desktop/模型考试实战/codex评分DeepSeekv4.md)
  - 这是本地评测记录，更适合单独管理，不建议混进题库 PR
- `/Users/guoruiling/Desktop/模型作答DeepSeek v4/`
  - 这是模型作答产物，不属于题库源码
- `tmp/`、运行日志、runtime 数据文件
  - 都不应进入正式 PR

## 后续追加规则

- 以后每次新增题目时，继续在本文件追加一个新批次，如：
  - `批次 002`
  - `批次 003`
- 每个批次只记：
  - 题目名
  - 所属能力桶
  - 关键考核点
  - 是否有 `starter/check/score/hidden_tests/meta tests`

## 下一步真正提 PR 时要做的事

1. 把这个目录换成对应的 git 仓库工作副本
2. 用本文件确认要提交的范围
3. 按批次拆 commit 或拆 PR
4. 提交后，在本文件补：
   - PR 链接
   - 提交日期
   - 合并状态

## 已准备好的配套文件

- [PR_001_草稿.md](/Users/guoruiling/Desktop/模型考试实战/PR_001_草稿.md)
- [PR_001_commit拆分建议.md](/Users/guoruiling/Desktop/模型考试实战/PR_001_commit拆分建议.md)
