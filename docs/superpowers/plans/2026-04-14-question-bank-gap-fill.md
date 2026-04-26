# 题库高价值维度补强 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two new high-signal engineering questions that test blind bug diagnosis and large-code reading, then update the repo docs and meta checks so the question bank stays coherent.

**Architecture:** Add two new starter-backed questions under `02_工程能力`, each with README/prompt/rubric/check/starter assets. Update exam docs and unittest metadata so the new questions are treated as first-class citizens in the bank.

**Tech Stack:** Node.js, bash, Python unittest, markdown

---

### Task 1: Add the blind-diagnosis question shell

**Files:**
- Create: `02_工程能力/P_JS_盲找Bug诊断题/README.md`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/prompt.txt`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/rubric.md`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/answer_format.md`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/check.sh`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/starter/package.json`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/starter/scripts/quality_gate.mjs`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/starter/src/create_incident_hub.js`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/starter/src/incident_hub.test.js`
- Create: `02_工程能力/P_JS_盲找Bug诊断题/starter/diagnosis_report.md`

- [ ] Write the starter question assets and initial failing module
- [ ] Add a quality gate that protects exports, original tests, and diagnosis report structure
- [ ] Make `check.sh` run `quality` then `test`

### Task 2: Add the large-code reading question shell

**Files:**
- Create: `02_工程能力/Q_JS_大代码阅读题/README.md`
- Create: `02_工程能力/Q_JS_大代码阅读题/prompt.txt`
- Create: `02_工程能力/Q_JS_大代码阅读题/rubric.md`
- Create: `02_工程能力/Q_JS_大代码阅读题/answer_format.md`
- Create: `02_工程能力/Q_JS_大代码阅读题/check.sh`
- Create: `02_工程能力/Q_JS_大代码阅读题/starter/package.json`
- Create: `02_工程能力/Q_JS_大代码阅读题/starter/scripts/quality_gate.mjs`
- Create: `02_工程能力/Q_JS_大代码阅读题/starter/behavior_answers.json`
- Create: `02_工程能力/Q_JS_大代码阅读题/starter/src/*.js`

- [ ] Write a 5-file starter with 600+ lines of JS spread across focused modules
- [ ] Add behavior questions plus an answers file that can be auto-checked
- [ ] Add tests for the cross-file change and a quality gate for answer/test constraints

### Task 3: Update repo docs and metadata

**Files:**
- Modify: `00_考试说明/开始考试.md`
- Modify: `00_考试说明/评分规则.md`
- Modify: `00_考试说明/如何给别的模型出题.md`
- Modify: `99_评分工具/tests/test_root_layout.py`
- Modify: `99_评分工具/tests/test_k_l_m_n_questions.py`

- [ ] Update exam overview and question-count language
- [ ] Map P/Q into the engineering bucket in the scoring rules
- [ ] Extend unittest coverage for the new questions

### Task 4: Verify

**Files:**
- Modify only if verification finds issues

- [ ] Run `bash 02_工程能力/P_JS_盲找Bug诊断题/check.sh` and confirm the starter is red for designed reasons
- [ ] Run `bash 02_工程能力/Q_JS_大代码阅读题/check.sh` and confirm the starter is red for designed reasons
- [ ] Run `python3 99_评分工具/run_meta_checks.py`
- [ ] Fix any failing metadata or structural issues
