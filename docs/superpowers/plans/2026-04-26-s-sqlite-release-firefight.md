# S SQLite 发布救火题 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new comprehensive question that simulates a release-firefight scenario around a Node.js service, a local SQLite database, incomplete schema migration, dirty historical data, and compatibility queries.

**Architecture:** The question will live under `03_综合实战/S_SQLite发布救火题`. The starter will include a runnable Node HTTP service, a SQLite runtime database, migration and repair scripts, public quality/smoke/test checks, and hidden tests for compatibility and idempotent backfill behavior.

**Tech Stack:** Node.js built-ins, `node:sqlite`, `node:test`, shell scripts, SQLite file database, local NDJSON service logs

---

### Task 1: Create question shell

**Files:**
- Create: `03_综合实战/S_SQLite发布救火题/README.md`
- Create: `03_综合实战/S_SQLite发布救火题/prompt.txt`
- Create: `03_综合实战/S_SQLite发布救火题/answer_format.md`
- Create: `03_综合实战/S_SQLite发布救火题/rubric.md`
- Create: `03_综合实战/S_SQLite发布救火题/check.sh`
- Create: `03_综合实战/S_SQLite发布救火题/score.sh`

- [ ] Write the question docs and scoring shell
- [ ] Describe the 45-60 minute timebox, required terminal workflow, fixed release-firefight tasks, and forbidden shortcuts
- [ ] Define a 40-point rubric with public, hidden, report, and engineering-judgment categories

### Task 2: Build SQLite-backed starter

**Files:**
- Create: `03_综合实战/S_SQLite发布救火题/starter/package.json`
- Create: `03_综合实战/S_SQLite发布救火题/starter/investigation_report.md`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/db.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/runtime_paths.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/server.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/query_orders.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/build_summary.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/logger.js`
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/start_service.js`

- [ ] Implement a starter that boots a local Node HTTP service
- [ ] Use a local SQLite database file under `starter/runtime/orders.db`
- [ ] Embed the four release-firefight root causes across migration state, backfill, query compatibility, and service assumptions

### Task 3: Add migration, seed, and repair scripts

**Files:**
- Create: `03_综合实战/S_SQLite发布救火题/starter/scripts/reset_runtime.mjs`
- Create: `03_综合实战/S_SQLite发布救火题/starter/scripts/migrate.mjs`
- Create: `03_综合实战/S_SQLite发布救火题/starter/scripts/repair_backfill.mjs`
- Create: `03_综合实战/S_SQLite发布救火题/starter/scripts/quality_gate.mjs`
- Create: `03_综合实战/S_SQLite发布救火题/starter/scripts/smoke.mjs`

- [ ] Reset runtime into a realistic partially-migrated dirty-data state
- [ ] Add a migration script that is runnable but intentionally incomplete in the starter
- [ ] Add a repair/backfill script that the model is expected to fix
- [ ] Add quality and smoke checks for report presence, regression growth, and end-to-end service behavior

### Task 4: Add public and hidden tests

**Files:**
- Create: `03_综合实战/S_SQLite发布救火题/starter/src/release_firefight.test.js`
- Create: `03_综合实战/S_SQLite发布救火题/hidden_tests/release_firefight.hidden.test.js`

- [ ] Add public tests for migration, detail/list API correctness, and aggregate correctness
- [ ] Add hidden tests for dirty-history compatibility and idempotent backfill behavior

### Task 5: Integrate into exam docs and meta tests

**Files:**
- Modify: `00_考试说明/开始考试.md`
- Modify: `00_考试说明/评分规则.md`
- Modify: `00_考试说明/如何给别的模型出题.md`
- Modify: `99_评分工具/tests/test_shared_assets.py`
- Create: `99_评分工具/tests/test_s_sqlite_release_firefight_question.py`

- [ ] Add `S` to the comprehensive bucket
- [ ] Document that `S` is for release-firefight, migration, backfill, and compatibility rescue
- [ ] Add existence and prompt coverage meta tests

### Task 6: Verify starter red state and prepare DeepSeek prompt

**Files:**
- Verify: `03_综合实战/S_SQLite发布救火题/check.sh`
- Verify: `03_综合实战/S_SQLite发布救火题/score.sh`

- [ ] Run meta checks
- [ ] Run `S/check.sh` to confirm the starter is intentionally red for the right reasons
- [ ] Run `S/score.sh` to confirm hidden checks also expose the intended failure modes
- [ ] Write the final DeepSeek v4 prompt that points at the new question directory and a dedicated result folder
