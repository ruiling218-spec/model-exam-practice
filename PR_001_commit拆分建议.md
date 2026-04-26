# PR 001 Commit 拆分建议

## 建议拆分

### Commit 1

`docs: reweight exam buckets and update hosting guidance`

包含：

- `00_考试说明/开始考试.md`
- `00_考试说明/评分规则.md`
- `00_考试说明/如何给别的模型出题.md`

### Commit 2

`feat(engineering): add blind-diagnosis and large-code-reading questions`

包含：

- `02_工程能力/P_JS_盲找Bug诊断题`
- `02_工程能力/Q_JS_大代码阅读题`

### Commit 3

`feat(comprehensive): add terminal-native dual-process firefight question`

包含：

- `03_综合实战/R_Node双进程文件队列排障题`

### Commit 4

`feat(comprehensive): add sqlite release-firefight question`

包含：

- `03_综合实战/S_SQLite发布救火题`

### Commit 5

`refactor(frontend-special): rebalance K-L-M-N-O question set`

包含：

- `03_综合实战/K_港口调度单文件题`
- `02_工程能力/L_ThreeJS_继承改造题`
- `02_工程能力/M_ThreeJS_调试排错题`
- `03_综合实战/N_模拟器控制台题`
- `03_综合实战/O_港口调度综合工程题`

### Commit 6

`test(meta): expand question-bank validation and hidden-score coverage`

包含：

- `99_评分工具/tests`
- `01_Coding/G_TS_多约束调度题`
- `02_工程能力/I_Backend_CI连环排障题`
- 其他本轮新增 `score.sh / hidden_tests / quality gate` 的同步改动

## 如果想缩成 2 个 PR

### PR A：题库扩容

- Commit 1
- Commit 2
- Commit 3
- Commit 4

### PR B：专项重构与评分链路增强

- Commit 5
- Commit 6

## 如果想只发 1 个 PR

保留上面的 commit 拆分，但放在同一个 PR 里。这样 reviewer 仍然比较容易读。
