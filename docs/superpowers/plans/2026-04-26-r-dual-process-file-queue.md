# R Dual-Process File Queue Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new terminal-native comprehensive question that exercises dual-process debugging with a Node.js API, worker, and file-backed queue.

**Architecture:** The question lives under `03_综合实战/R_Node双进程文件队列排障题` and ships a runnable starter with intentional root causes, public validation scripts, hidden tests, and prompt/rubric docs. The starter uses real processes and local files so models must combine terminal commands, logs, HTTP calls, and code edits.

**Tech Stack:** Node.js built-ins, `node:test`, shell scripts, local JSON/NDJSON runtime files

---

### Task 1: Create Question Shell

**Files:**
- Create: `03_综合实战/R_Node双进程文件队列排障题/README.md`
- Create: `03_综合实战/R_Node双进程文件队列排障题/prompt.txt`
- Create: `03_综合实战/R_Node双进程文件队列排障题/answer_format.md`
- Create: `03_综合实战/R_Node双进程文件队列排障题/rubric.md`
- Create: `03_综合实战/R_Node双进程文件队列排障题/check.sh`
- Create: `03_综合实战/R_Node双进程文件队列排障题/score.sh`

- [ ] Write the question docs and scoring shell
- [ ] Describe the timebox, required terminal workflow, fixed tasks, and forbidden shortcuts
- [ ] Define a 40-point rubric

### Task 2: Build Runnable Buggy Starter

**Files:**
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/package.json`
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/investigation_report.md`
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/src/*.js`

- [ ] Implement the API process
- [ ] Implement the worker process
- [ ] Implement file-backed queue, job state, worker heartbeat, and NDJSON logs
- [ ] Intentionally embed the four root causes

### Task 3: Add Public Validation

**Files:**
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/scripts/quality_gate.mjs`
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/scripts/smoke.mjs`
- Create: `03_综合实战/R_Node双进程文件队列排障题/starter/src/dispatch_bridge.test.js`

- [ ] Require the investigation report and regression-test growth
- [ ] Add a smoke script that boots both processes and drives the system end-to-end
- [ ] Add public tests for end-to-end completion, truthful state, and log correlation

### Task 4: Add Hidden Validation

**Files:**
- Create: `03_综合实战/R_Node双进程文件队列排障题/hidden_tests/dispatch_bridge.hidden.test.js`

- [ ] Add hidden checks for stale queue status precedence
- [ ] Add hidden checks for restart-time state consistency

### Task 5: Integrate With Exam Docs

**Files:**
- Modify: `00_考试说明/开始考试.md`
- Modify: `00_考试说明/评分规则.md`
- Modify: `00_考试说明/如何给别的模型出题.md`

- [ ] Add `R` to the question bank and comprehensive bucket
- [ ] Explain when `R` should be used to pressure terminal-native agentic ability

### Task 6: Meta Tests And Verification

**Files:**
- Create: `99_评分工具/tests/test_r_dual_process_question.py`
- Modify: `99_评分工具/tests/test_shared_assets.py`

- [ ] Add existence and prompt coverage tests for `R`
- [ ] Run meta checks
- [ ] Run `R/check.sh` and `R/score.sh` to confirm the starter is intentionally red for the right reasons
