# Model Exam DOCX Rebalance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite `模型考试.docx` into a balanced six-question exam set that removes duplicate prompts and adds maintenance, debugging, and product-front-end coverage.

**Architecture:** Draft the replacement document in a structured intermediate HTML file, then convert it to `.docx` with `textutil`. Keep the scope tightly focused on document content, numbering, and requirement wording rather than changing the rest of the repo.

**Tech Stack:** HTML, `textutil`, shell verification

---

### Task 1: Freeze the redesign scope in repo docs

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/docs/superpowers/specs/2026-04-09-model-exam-docx-rebalance-design.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/docs/superpowers/plans/2026-04-09-model-exam-docx-rebalance.md`

- [ ] **Step 1: Write the redesign spec**

Capture:

- which prompts stay
- which prompts are removed
- what new capability gaps are being filled
- how instrumentation expectations are strengthened

- [ ] **Step 2: Write the implementation plan**

Document the content rewrite flow:

- draft editable source
- convert to docx
- verify resulting text

### Task 2: Draft the replacement exam content

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/tmp/docs/model_exam_rebalanced.html`

- [ ] **Step 1: Rewrite the document into six prompts**

Include:

- prompt 1 `Möbius Strip Highway`
- prompt 2 `金门大桥增强版`
- prompt 3 `港口调度系统：agentic coding`
- prompt 4 `代码继承与局部改造题`
- prompt 5 `调试排错题`
- prompt 6 `实时模拟器控制台与调试面板题`

- [ ] **Step 2: Add shared framing text**

Add a short opening section that explains:

- this is a front-end / graphics / engineering exam set
- prompts emphasize auditable engineering over demo screenshots

### Task 3: Replace the DOCX artifact

**Files:**
- Modify: `/Users/guoruiling/Desktop/模型考试实战/模型考试.docx`
- Create: `/Users/guoruiling/Desktop/模型考试实战/tmp/docs/模型考试_before_rebalance_2026-04-09.docx`

- [ ] **Step 1: Back up the original DOCX**

Run: `cp '/Users/guoruiling/Desktop/模型考试实战/模型考试.docx' '/Users/guoruiling/Desktop/模型考试实战/tmp/docs/模型考试_before_rebalance_2026-04-09.docx'`
Expected: backup file exists under `tmp/docs`

- [ ] **Step 2: Convert the HTML draft into the final DOCX**

Run: `textutil -convert docx '/Users/guoruiling/Desktop/模型考试实战/tmp/docs/model_exam_rebalanced.html' -output '/Users/guoruiling/Desktop/模型考试实战/模型考试.docx'`
Expected: `模型考试.docx` updated successfully

### Task 4: Verify the rewritten document

**Files:**
- Test: `/Users/guoruiling/Desktop/模型考试实战/模型考试.docx`

- [ ] **Step 1: Extract plain text and verify structure**

Run: `textutil -convert txt -stdout '/Users/guoruiling/Desktop/模型考试实战/模型考试.docx'`
Expected:

- six prompts present
- `Quantum Lattice` absent
- `prompt 2 金门大桥` absent
- new maintenance/debug/UI prompts present

- [ ] **Step 2: Spot-check key requirement phrases**

Verify the extracted text contains:

- instrumentation terms such as `FPS` and `draw call`
- maintenance terms such as `兼容` and `局部重构`
- debugging terms such as `视觉 bug` and `性能 bug`
- product-front-end terms such as `日志`, `筛选`, `历史回放`
