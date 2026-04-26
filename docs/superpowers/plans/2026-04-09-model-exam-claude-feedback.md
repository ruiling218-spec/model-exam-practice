# Model Exam Claude Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply Claude's review by reducing DOCX prompt duplication and adding executable starter-backed front-end engineering questions.

**Architecture:** Treat the DOCX as the human-facing exam booklet and the repo directories as the executable source of truth. Add tests first for the new question assets, then create the starter projects and finally rewrite the DOCX to match the repo.

**Tech Stack:** Markdown, HTML, shell checks, Node.js test runner, `textutil`

---

### Task 1: Freeze the revised scope in docs

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/docs/superpowers/specs/2026-04-09-model-exam-claude-feedback-design.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/docs/superpowers/plans/2026-04-09-model-exam-claude-feedback.md`

- [ ] **Step 1: Capture the new scope**
- [ ] **Step 2: Record the implementation order**

### Task 2: Add meta-tests first

**Files:**
- Modify: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_root_layout.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_k_l_m_n_questions.py`

- [ ] **Step 1: Add failing expectations for new question directories**
- [ ] **Step 2: Add failing checks for starter-backed assets and shell checks**

### Task 3: Create the slimmed scene-prompt question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/K_港口调度单文件题/starter/index.html`

- [ ] **Step 1: Write the reduced prompt focused on state, scheduling, and picking**
- [ ] **Step 2: Add a lightweight structural starter and shell check**
- [ ] **Step 3: Add rubric and answer format**

### Task 4: Create the inheritance/refactor starter question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/L_ThreeJS_继承改造题/...`

- [ ] **Step 1: Add the starter project with a real compatibility bug**
- [ ] **Step 2: Write tests that fail in the starter state**
- [ ] **Step 3: Add README, prompt, rubric, and check**

### Task 5: Create the debugging starter question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/M_ThreeJS_调试排错题/...`

- [ ] **Step 1: Add the starter project with one visual, state, performance, and interaction bug**
- [ ] **Step 2: Encode expected behavior in tests and checks**
- [ ] **Step 3: Add README, prompt, rubric, and check**

### Task 6: Create the control-console starter question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/N_模拟器控制台题/...`

- [ ] **Step 1: Add an independent simulator starter**
- [ ] **Step 2: Add tests/checks for console structure and state wiring**
- [ ] **Step 3: Add README, prompt, rubric, and check**

### Task 7: Rewrite the DOCX booklet

**Files:**
- Modify: `/Users/guoruiling/Desktop/模型考试实战/tmp/docs/model_exam_rebalanced.html`
- Modify: `/Users/guoruiling/Desktop/模型考试实战/模型考试.docx`

- [ ] **Step 1: Rewrite the booklet down to four questions**
- [ ] **Step 2: Re-convert HTML to DOCX**
- [ ] **Step 3: Re-extract text and verify the booklet matches the repo**

### Task 8: Verify everything end-to-end

**Files:**
- Test: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_k_l_m_n_questions.py`
- Test: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/run_meta_checks.py`
- Test: `/Users/guoruiling/Desktop/模型考试实战/**/check.sh`

- [ ] **Step 1: Run meta-tests**
- [ ] **Step 2: Run each new question check**
- [ ] **Step 3: Re-extract DOCX text and confirm duplication is gone**
