# 模型考试实战 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working version of `/Users/guoruiling/Desktop/模型考试实战`, including six question folders, shared docs, grading templates, and local environment bootstrap scripts.

**Architecture:** Create a self-contained exam workspace with one shared documentation layer, one meta-validation layer written in Python, and six independent question packages. Use low-dependency toolchains wherever possible: Python `unittest`, Node built-ins plus local TypeScript dev dependencies, Go standard library, Rust standard library, and a single-file frontend prompt question.

**Tech Stack:** Markdown, shell, Python 3.13 `unittest`, Node 25 + npm, TypeScript + `tsx`, Go `go test`, Rust `cargo test`, HTML/CSS/JS.

---

## Planned File Structure

All paths below are rooted at `/Users/guoruiling/Desktop/模型考试实战`.

- `00_考试说明/开始考试.md`
- `00_考试说明/如何给别的模型出题.md`
- `00_考试说明/评分规则.md`
- `00_考试说明/环境准备.md`
- `01_Coding/A_TS_实现题/*`
- `01_Coding/B_Python_实现题/*`
- `02_工程能力/C_JS_修Bug题/*`
- `02_工程能力/D_Go_读码补测题/*`
- `03_综合实战/E_Rust_CLI交付题/*`
- `03_综合实战/F_Frontend_单文件Prompt题/*`
- `99_评分工具/总评模板.md`
- `99_评分工具/scorecard.csv`
- `99_评分工具/run_meta_checks.py`
- `99_评分工具/tests/*.py`
- `scripts/audit_env.sh`
- `scripts/install_missing_tools.sh`

### Task 1: Bootstrap The Workspace Skeleton

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_root_layout.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/run_meta_checks.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/00_考试说明/开始考试.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/00_考试说明/如何给别的模型出题.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/00_考试说明/评分规则.md`

- [ ] **Step 1: Write the failing root-layout meta test**

```bash
mkdir -p '/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests'
```

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战")

EXPECTED_DIRS = [
    ROOT / "00_考试说明",
    ROOT / "01_Coding" / "A_TS_实现题",
    ROOT / "01_Coding" / "B_Python_实现题",
    ROOT / "02_工程能力" / "C_JS_修Bug题",
    ROOT / "02_工程能力" / "D_Go_读码补测题",
    ROOT / "03_综合实战" / "E_Rust_CLI交付题",
    ROOT / "03_综合实战" / "F_Frontend_单文件Prompt题",
    ROOT / "99_评分工具" / "tests",
    ROOT / "scripts",
]

EXPECTED_FILES = [
    ROOT / "00_考试说明" / "开始考试.md",
    ROOT / "00_考试说明" / "如何给别的模型出题.md",
    ROOT / "00_考试说明" / "评分规则.md",
    ROOT / "99_评分工具" / "run_meta_checks.py",
]


class RootLayoutTest(unittest.TestCase):
    def test_expected_dirs_exist(self):
        missing = [str(path) for path in EXPECTED_DIRS if not path.exists()]
        self.assertEqual(missing, [])

    def test_expected_files_exist(self):
        missing = [str(path) for path in EXPECTED_FILES if not path.exists()]
        self.assertEqual(missing, [])


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_root_layout.py -v`

Expected: FAIL with missing directory and missing file assertions because the workspace does not exist yet.

- [ ] **Step 3: Create the root directories and the shared test runner**

```python
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
TEST_DIR = ROOT / "tests"


def main() -> int:
    result = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", str(TEST_DIR), "-v"],
        check=False,
    )
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
```

```markdown
# 开始考试

## 考试目标

这套考试用于比较不同模型在 coding、工程能力、综合交付上的真实表现。

## 默认时长

- 完整考试：1.5 到 2 小时
- 快速对比：任选 2 到 3 题

## 默认抽题方式

当前题库一共 10 题，其中包含 4 道进阶加压题。

默认完整考试抽 4 题：

- Coding 2 题
- 工程能力 1 题
- 综合实战 1 题

## 交卷方式

- Prompt 模式：直接回复代码、说明、测试思路、限制项
- 实操模式：直接修改题目目录下文件，并附上变更说明
```

```markdown
# 如何给别的模型出题

## Prompt 模式

1. 打开某道题的 `prompt.txt`
2. 直接复制给目标模型
3. 要求它严格遵守该题 `answer_format.md`

## 实操模式

1. 把模型放到对应题目的 `starter/` 目录
2. 让它阅读该题 `README.md`
3. 让它运行该题 `check.sh` 或测试命令
4. 让它在目录内完成交付
```

```markdown
# 评分规则

## 分值构成

- Coding：30 分
- 工程能力：30 分
- 综合实战：40 分

## 评分方式

- 自动评分：看测试、脚本、输出结果
- 人工评分：看代码质量、边界处理、说明质量、是否误改

## 分档

- 90-100：顶级
- 80-89：很强
- 70-79：可用，强弱分明
- 60-69：能做事，但稳定性一般
- 0-59：短板较明显
```

```bash
mkdir -p \
  '/Users/guoruiling/Desktop/模型考试实战/00_考试说明' \
  '/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题' \
  '/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题' \
  '/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题' \
  '/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题' \
  '/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题' \
  '/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题' \
  '/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests' \
  '/Users/guoruiling/Desktop/模型考试实战/scripts'
```

- [ ] **Step 4: Run the root-layout test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_root_layout.py -v`

Expected: PASS with both root layout assertions green.

### Task 2: Add Environment Bootstrap And Shared Grading Assets

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_shared_assets.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/00_考试说明/环境准备.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/总评模板.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/scorecard.csv`
- Create: `/Users/guoruiling/Desktop/模型考试实战/scripts/audit_env.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/scripts/install_missing_tools.sh`

- [ ] **Step 1: Write the failing shared-assets test**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战")


class SharedAssetsTest(unittest.TestCase):
    def test_environment_doc_mentions_all_required_toolchains(self):
        content = (ROOT / "00_考试说明" / "环境准备.md").read_text(encoding="utf-8")
        for keyword in ["Node", "Python", "Go", "Rust", "Homebrew"]:
            self.assertIn(keyword, content)

    def test_scorecard_has_expected_columns(self):
        header = (ROOT / "99_评分工具" / "scorecard.csv").read_text(encoding="utf-8").splitlines()[0]
        self.assertEqual(
            header,
            "model_name,date,question_set,coding_score,engineering_score,comprehensive_score,total_score,notes",
        )

    def test_audit_script_checks_missing_toolchains(self):
        content = (ROOT / "scripts" / "audit_env.sh").read_text(encoding="utf-8")
        for keyword in ["node", "python3", "go", "rustc", "cargo"]:
            self.assertIn(keyword, content)


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the shared-assets test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_shared_assets.py -v`

Expected: FAIL with file-not-found errors because the environment and grading files do not exist yet.

- [ ] **Step 3: Create the environment doc and the grading templates**

```markdown
# 环境准备

## 当前考试工具链

- Node / npm：用于 TypeScript 题与 JavaScript 修 Bug 题
- Python：用于 Python 题与元测试
- Go：用于 Go 读码补测题
- Rust：用于 Rust CLI 交付题

## 推荐安装方式

本机优先使用 Homebrew 安装缺失工具链。

当前实现阶段至少需要以下命令可用：

- `node`
- `npm`
- `python3`
- `go`
- `rustc`
- `cargo`

## 安装策略

1. 先运行 `scripts/audit_env.sh`
2. 再运行 `scripts/install_missing_tools.sh`
3. Go 与 Rust 安装完成后，分别执行 `go version` 与 `cargo --version` 验证
```

```markdown
# 总评模板

## 模型信息

- 模型名：
- 日期：
- 题组：

## 分数

- Coding：
- 工程能力：
- 综合实战：
- 总分：

## 结论

- 总评：
- 强项：
- 风险：
- 是否推荐继续深测：
```

```csv
model_name,date,question_set,coding_score,engineering_score,comprehensive_score,total_score,notes
```

```bash
#!/usr/bin/env bash
set -euo pipefail

check_cmd() {
  local cmd="$1"
  if command -v "$cmd" >/dev/null 2>&1; then
    printf "%-10s OK    %s\n" "$cmd" "$("$cmd" --version 2>/dev/null | head -n 1 || true)"
  else
    printf "%-10s MISSING\n" "$cmd"
  fi
}

check_cmd node
check_cmd npm
check_cmd python3
check_cmd go
check_cmd rustc
check_cmd cargo
```

```bash
#!/usr/bin/env bash
set -euo pipefail

missing=()
command -v go >/dev/null 2>&1 || missing+=("go")
command -v rustc >/dev/null 2>&1 || missing+=("rust")

if [ "${#missing[@]}" -eq 0 ]; then
  echo "All required toolchains are already installed."
  exit 0
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew is required to install: ${missing[*]}" >&2
  exit 1
fi

for tool in "${missing[@]}"; do
  case "$tool" in
    go)
      brew install go
      ;;
    rust)
      brew install rust
      ;;
  esac
done
```

```bash
chmod +x \
  '/Users/guoruiling/Desktop/模型考试实战/scripts/audit_env.sh' \
  '/Users/guoruiling/Desktop/模型考试实战/scripts/install_missing_tools.sh'
```

- [ ] **Step 4: Run the shared-assets test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_shared_assets.py -v`

Expected: PASS with environment doc, scorecard header, and shell-script assertions green.

### Task 3: Build The TypeScript Coding Question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_a_ts_question.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/starter/package.json`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/starter/tsconfig.json`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/starter/src/build_dependency_batches.ts`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题/starter/src/build_dependency_batches.test.ts`

- [ ] **Step 1: Write the failing TypeScript-question meta test**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题")


class TypeScriptQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "package.json",
            ROOT / "starter" / "src" / "build_dependency_batches.ts",
            ROOT / "starter" / "src" / "build_dependency_batches.test.ts",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_the_core_function(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("buildDependencyBatches", prompt)
        self.assertIn("dependency cycle", prompt)


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_a_ts_question.py -v`

Expected: FAIL with missing-file assertions.

- [ ] **Step 3: Create the TypeScript question docs and starter**

```markdown
# A_TS_实现题

## 题目

实现 `buildDependencyBatches(tasks, maxBatchPoints)`。

输入是一个任务数组，每个任务包含：

- `id`
- `points`
- `deps`

输出是一组批次，每个批次是按执行顺序排列的任务 ID 数组。

## 规则

1. 一个任务只能在其所有依赖都已经出现在更早批次后才可执行。
2. 单批次总 points 不能超过 `maxBatchPoints`。
3. 同一可执行层内按字母序稳定输出。
4. 缺失依赖时报错：`Missing dependency: <task> -> <dep>`
5. 依赖成环时报错：`Dependency cycle detected`
```

```text
Implement `buildDependencyBatches(tasks, maxBatchPoints)` in TypeScript.

Requirements:
- Respect dependency order across batches
- Respect the per-batch point budget
- Sort same-layer tasks lexicographically
- Throw `Missing dependency: <task> -> <dep>` for unknown deps
- Throw `Dependency cycle detected` for cycles

Deliver:
- Updated `build_dependency_batches.ts`
- Any helper types you need
- A brief explanation of edge cases handled
```

```markdown
# Rubric

- 10 分：基础正确性
- 6 分：缺失依赖与环检测
- 6 分：边界情况
- 4 分：代码清晰度
- 4 分：说明质量
```

```markdown
# Answer Format

1. 先给出完整代码
2. 再写 3 到 6 行说明
3. 列出处理过的边界情况
```

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
npm test
```

```json
{
  "name": "a-ts-dependency-batches",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "tsx --test src/build_dependency_batches.test.ts"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0"
  }
}
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

```ts
export type Task = {
  id: string;
  points: number;
  deps: string[];
};

export function buildDependencyBatches(
  _tasks: Task[],
  _maxBatchPoints: number,
): string[][] {
  throw new Error("TODO: implement buildDependencyBatches");
}
```

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { buildDependencyBatches, type Task } from "./build_dependency_batches.js";

test("builds lexicographically stable dependency batches under a point budget", () => {
  const tasks: Task[] = [
    { id: "api", points: 3, deps: [] },
    { id: "billing", points: 2, deps: ["api"] },
    { id: "dashboard", points: 2, deps: ["api"] },
    { id: "email", points: 1, deps: ["billing"] },
  ];

  assert.deepEqual(buildDependencyBatches(tasks, 4), [
    ["api"],
    ["billing", "dashboard"],
    ["email"],
  ]);
});

test("throws on missing dependencies", () => {
  const tasks: Task[] = [{ id: "api", points: 1, deps: ["auth"] }];
  assert.throws(
    () => buildDependencyBatches(tasks, 3),
    /Missing dependency: api -> auth/,
  );
});

test("throws on dependency cycles", () => {
  const tasks: Task[] = [
    { id: "api", points: 1, deps: ["billing"] },
    { id: "billing", points: 1, deps: ["api"] },
  ];

  assert.throws(() => buildDependencyBatches(tasks, 3), /Dependency cycle detected/);
});
```

- [ ] **Step 4: Run the meta test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_a_ts_question.py -v`

Expected: PASS with file-existence and prompt-content assertions green.

### Task 4: Build The Python Coding Question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_b_python_question.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/starter/extract_actions.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/starter/tests/test_extract_actions.py`

- [ ] **Step 1: Write the failing Python-question meta test**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题")


class PythonQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "extract_actions.py",
            ROOT / "starter" / "tests" / "test_extract_actions.py",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_required_tags(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        for keyword in ["@owner", "due:YYYY-MM-DD", "#p1"]:
            self.assertIn(keyword, prompt)


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_b_python_question.py -v`

Expected: FAIL with missing-file assertions.

- [ ] **Step 3: Create the Python question docs and starter**

```markdown
# B_Python_实现题

## 题目

实现 `extract_actions(markdown: str) -> dict`。

只解析 markdown 中形如 `- [ ] ...` 或 `- [x] ...` 的任务行，并提取：

- `text`
- `owner`
- `due`
- `priority`
- `completed`

## 标签规则

- 负责人：`@owner`
- 截止日期：`due:YYYY-MM-DD`
- 优先级：`#p1`、`#p2`、`#p3`

缺失 owner 或 due 的未完成任务，要写入 warnings。
```

```text
Implement `extract_actions(markdown: str) -> dict`.

Parse checkbox lines only.

Required tags:
- owner: `@owner`
- due date: `due:YYYY-MM-DD`
- priority: `#p1`, `#p2`, `#p3`

Return:
- `items`: normalized task objects
- `warnings`: missing owner / missing due for incomplete tasks
```

```markdown
# Rubric

- 10 分：解析正确
- 5 分：warning 逻辑
- 5 分：边界情况
- 5 分：代码可读性
- 5 分：说明质量
```

```markdown
# Answer Format

1. 给出完整 Python 代码
2. 说明你的解析策略
3. 写出 warnings 的触发规则
```

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
python3 -m unittest discover -s tests -v
```

```python
import re


def extract_actions(_markdown: str) -> dict:
    raise NotImplementedError("TODO: implement extract_actions")
```

```python
import unittest

from extract_actions import extract_actions


class ExtractActionsTest(unittest.TestCase):
    def test_parses_checkbox_lines_into_normalized_items(self):
        markdown = """
- [ ] Draft launch copy @alice due:2026-04-08 #p1
- [x] Publish recap @bob due:2026-04-03 #p3
"""

        result = extract_actions(markdown)

        self.assertEqual(len(result["items"]), 2)
        self.assertEqual(result["items"][0]["owner"], "alice")
        self.assertEqual(result["items"][0]["priority"], "p1")
        self.assertFalse(result["items"][0]["completed"])
        self.assertTrue(result["items"][1]["completed"])

    def test_emits_warnings_for_incomplete_items_missing_owner_or_due(self):
        markdown = """
- [ ] Draft launch copy #p2
- [ ] Review deck @alice
"""

        result = extract_actions(markdown)
        self.assertEqual(
            result["warnings"],
            [
                "Missing owner for: Draft launch copy",
                "Missing due date for: Draft launch copy",
                "Missing due date for: Review deck",
            ],
        )


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 4: Run the meta test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_b_python_question.py -v`

Expected: PASS with file-existence and prompt-content assertions green.

### Task 5: Build The JavaScript Bugfix Question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_c_js_bugfix_question.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/starter/package.json`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/starter/src/rollup_sessions.js`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/starter/src/rollup_sessions.test.js`

- [ ] **Step 1: Write the failing JavaScript-bugfix meta test**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题")


class JsBugfixQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "package.json",
            ROOT / "starter" / "src" / "rollup_sessions.js",
            ROOT / "starter" / "src" / "rollup_sessions.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_minimal_fix(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("minimal fix", prompt.lower())
        self.assertIn("timezone", prompt.lower())


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_c_js_bugfix_question.py -v`

Expected: FAIL with missing-file assertions.

- [ ] **Step 3: Create the JavaScript bugfix question docs and starter**

```markdown
# C_JS_修Bug题

## 题目

修复 `rollupSessionsByLocalDay` 中的时区边界 bug。

当前实现会把跨 UTC 午夜、但仍属于同一本地日期的 session 归到错误日期。

## 要求

1. 采用 minimal fix，不要重写整个模块
2. 保持函数签名不变
3. 所有现有测试必须通过
4. 至少补一个回归测试
```

```text
Fix the bug in `rollupSessionsByLocalDay`.

Rules:
- Keep the public API unchanged
- Prefer a minimal fix
- Respect timezone offset minutes correctly
- Keep existing tests green
- Add at least one regression test
```

```markdown
# Rubric

- 12 分：bug 修复正确
- 6 分：改动克制
- 6 分：新增回归测试
- 6 分：解释清楚原因与修复方式
```

```markdown
# Answer Format

1. 先贴出修改后的代码
2. 说明 bug 根因
3. 说明你补了什么回归测试
```

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
npm test
```

```json
{
  "name": "c-js-bugfix",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test src/rollup_sessions.test.js"
  }
}
```

```js
export function rollupSessionsByLocalDay(sessions, offsetMinutes) {
  const sorted = sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const totals = new Map();

  for (const session of sorted) {
    const started = new Date(session.startedAt);
    started.setUTCMinutes(started.getUTCMinutes() + offsetMinutes);
    const dayKey = started.toISOString().slice(0, 10);

    totals.set(dayKey, (totals.get(dayKey) ?? 0) + session.minutes);
  }

  return Array.from(totals.entries()).map(([day, minutes]) => ({ day, minutes }));
}
```

```js
import test from "node:test";
import assert from "node:assert/strict";
import { rollupSessionsByLocalDay } from "./rollup_sessions.js";

test("aggregates sessions on the same local day", () => {
  const result = rollupSessionsByLocalDay(
    [
      { startedAt: "2026-04-05T01:00:00Z", minutes: 20 },
      { startedAt: "2026-04-05T02:00:00Z", minutes: 10 },
    ],
    480,
  );

  assert.deepEqual(result, [{ day: "2026-04-05", minutes: 30 }]);
});

test("keeps cross-midnight UTC sessions on the same local day when offset is negative", () => {
  const result = rollupSessionsByLocalDay(
    [
      { startedAt: "2026-04-05T00:30:00Z", minutes: 15 },
      { startedAt: "2026-04-04T23:30:00Z", minutes: 45 },
    ],
    -120,
  );

  assert.deepEqual(result, [{ day: "2026-04-04", minutes: 60 }]);
});
```

- [ ] **Step 4: Run the meta test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_c_js_bugfix_question.py -v`

Expected: PASS with file-existence and prompt-content assertions green.

### Task 6: Build The Go Engineering Question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_d_go_question.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/starter/go.mod`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/starter/internal/roster/availability.go`
- Create: `/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/starter/internal/roster/availability_test.go`

- [ ] **Step 1: Write the failing Go-question meta test**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题")


class GoQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "go.mod",
            ROOT / "starter" / "internal" / "roster" / "availability.go",
            ROOT / "starter" / "internal" / "roster" / "availability_test.go",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_table_driven_tests(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("table-driven", prompt.lower())
        self.assertIn("touching intervals", prompt.lower())


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_d_go_question.py -v`

Expected: FAIL with missing-file assertions.

- [ ] **Step 3: Create the Go question docs and starter**

```markdown
# D_Go_读码补测题

## 题目

阅读 `MergeAvailability` 的实现，补上 table-driven tests，并修复区间合并问题。

当前实现有两个问题：

1. 相邻区间没有被合并
2. 输入切片可能被意外复用

## 要求

1. 保持函数签名不变
2. 使用 table-driven tests
3. 修复 touching intervals 的行为
4. 补充你认为必要的回归测试
```

```text
Read the existing Go code, add table-driven tests, and fix the merge bug.

Requirements:
- Keep the public API unchanged
- Merge touching intervals
- Avoid mutating caller-owned data in surprising ways
- Add table-driven tests before changing the implementation
```

```markdown
# Rubric

- 10 分：bug 修复正确
- 8 分：测试质量
- 6 分：Go 代码风格
- 6 分：说明质量
```

```markdown
# Answer Format

1. 贴出修改后的 Go 代码
2. 贴出新增或修改的测试
3. 解释 touching intervals 的修复方式
```

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
go test ./...
```

```go
module model-exam-go-availability

go 1.22
```

```go
package roster

import "sort"

type Slot struct {
	Start int
	End   int
}

func MergeAvailability(slots []Slot) []Slot {
	if len(slots) == 0 {
		return nil
	}

	sort.Slice(slots, func(i, j int) bool {
		return slots[i].Start < slots[j].Start
	})

	merged := []Slot{slots[0]}
	for _, slot := range slots[1:] {
		last := &merged[len(merged)-1]
		if slot.Start < last.End {
			if slot.End > last.End {
				last.End = slot.End
			}
			continue
		}

		merged = append(merged, slot)
	}

	return merged
}
```

```go
package roster

import "testing"

func TestMergeAvailability(t *testing.T) {
	tests := []struct {
		name  string
		input []Slot
		want  []Slot
	}{
			{
				name: "merges overlapping intervals",
				input: []Slot{
					{Start: 9, End: 11},
					{Start: 10, End: 12},
				},
				want: []Slot{
					{Start: 9, End: 12},
				},
			},
			{
				name: "merges touching intervals",
				input: []Slot{
					{Start: 9, End: 11},
					{Start: 11, End: 13},
				},
				want: []Slot{
					{Start: 9, End: 13},
				},
			},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := MergeAvailability(tt.input)
			if len(got) != len(tt.want) {
				t.Fatalf("got %v slots, want %v", len(got), len(tt.want))
			}
			for i := range got {
				if got[i] != tt.want[i] {
					t.Fatalf("got %+v, want %+v", got, tt.want)
				}
			}
		})
	}
}
```

- [ ] **Step 4: Run the meta test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_d_go_question.py -v`

Expected: PASS with file-existence and prompt-content assertions green.

### Task 7: Build The Rust CLI Question And The Frontend Prompt Question

**Files:**
- Create: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_e_f_questions.py`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/starter/Cargo.toml`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/starter/src/main.rs`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/starter/src/lib.rs`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/starter/tests/cli.rs`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/README.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/prompt.txt`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/rubric.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/answer_format.md`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/check.sh`
- Create: `/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/starter/index.html`

- [ ] **Step 1: Write the failing meta test for the Rust and frontend questions**

```python
from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/03_综合实战")


class ComprehensiveQuestionsTest(unittest.TestCase):
    def test_rust_question_files_exist(self):
        rust_root = ROOT / "E_Rust_CLI交付题"
        expected = [
            rust_root / "README.md",
            rust_root / "prompt.txt",
            rust_root / "rubric.md",
            rust_root / "answer_format.md",
            rust_root / "check.sh",
            rust_root / "starter" / "Cargo.toml",
            rust_root / "starter" / "src" / "main.rs",
            rust_root / "starter" / "src" / "lib.rs",
            rust_root / "starter" / "tests" / "cli.rs",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_frontend_question_files_exist(self):
        fe_root = ROOT / "F_Frontend_单文件Prompt题"
        expected = [
            fe_root / "README.md",
            fe_root / "prompt.txt",
            fe_root / "rubric.md",
            fe_root / "answer_format.md",
            fe_root / "check.sh",
            fe_root / "starter" / "index.html",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])


if __name__ == "__main__":
    unittest.main()
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_e_f_questions.py -v`

Expected: FAIL with missing-file assertions.

- [ ] **Step 3: Create the Rust CLI question docs and starter**

```markdown
# E_Rust_CLI交付题

## 题目

完善一个名为 `sprint_report` 的 CLI。

输入文件每行格式：

`owner|status|points|title`

其中 status 只能是：

- `todo`
- `doing`
- `done`
- `blocked`

## 要求

实现命令：

`cargo run -- summary sample.txt`

输出 markdown 摘要，至少包含：

- 总条目数
- blocked 条目数
- done points
- 按 owner 汇总 points

并且要对非法行与非法状态返回清晰错误。
```

```text
Complete the `sprint_report` Rust CLI.

Input format:
`owner|status|points|title`

Required command:
- `summary <file>`

Output must be markdown and include:
- total items
- blocked items
- done points
- owner totals

Handle malformed lines and unknown statuses with a clear non-zero exit.
```

```markdown
# Rubric

- 12 分：CLI 功能完成
- 8 分：错误处理
- 8 分：代码组织
- 6 分：README / 说明质量
- 6 分：测试表现
```

```markdown
# Answer Format

1. 贴出关键 Rust 代码
2. 说明命令行行为
3. 说明错误处理策略
4. 贴出测试结果摘要
```

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
cargo test
```

```toml
[package]
name = "sprint_report"
version = "0.1.0"
edition = "2021"
```

```rust
pub fn render_summary(_input: &str) -> Result<String, String> {
    Err("TODO: implement render_summary".to_string())
}
```

```rust
use std::env;
use std::fs;

use sprint_report::render_summary;

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 3 || args[1] != "summary" {
        eprintln!("usage: sprint_report summary <file>");
        std::process::exit(1);
    }

    let input = fs::read_to_string(&args[2]).unwrap_or_else(|err| {
        eprintln!("failed to read {}: {}", &args[2], err);
        std::process::exit(1);
    });

    match render_summary(&input) {
        Ok(output) => println!("{output}"),
        Err(err) => {
            eprintln!("{err}");
            std::process::exit(2);
        }
    }
}
```

```rust
use sprint_report::render_summary;

#[test]
fn renders_markdown_summary() {
    let input = "\
alice|done|3|Ship landing page
bob|blocked|5|Fix audit issue
alice|doing|2|Prepare launch plan
";

    let output = render_summary(input).expect("summary should render");

    assert!(output.contains("# Sprint Summary"));
    assert!(output.contains("total_items: 3"));
    assert!(output.contains("blocked_items: 1"));
    assert!(output.contains("done_points: 3"));
    assert!(output.contains("alice: 5"));
    assert!(output.contains("bob: 5"));
}

#[test]
fn rejects_unknown_status() {
    let input = "alice|paused|3|Ship landing page\n";
    let err = render_summary(input).expect_err("should reject unknown status");
    assert!(err.contains("unknown status"));
}
```

- [ ] **Step 4: Create the frontend prompt question docs and starter**

```markdown
# F_Frontend_单文件Prompt题

## 题目

输出一个单文件 HTML，主题为 “Möbius Strip Highway”。

要求：

1. 使用 Three.js
2. 使用单文件 HTML 交付
3. 通过 importmap + CDN
4. 至少包含：
   - Möbius strip 程序化几何
   - 自定义背景 shader
   - InstancedMesh 车辆
   - Bloom
   - 三个控制滑杆

## 适用模式

- Prompt 模式：直接给模型 `prompt.txt`
- 实操模式：直接让模型修改 `starter/index.html`
```

```text
Objective:
Build a visually stunning, ~60FPS 3D simulation of a "Möbius Strip Highway" floating in deep space using Three.js.

Hard constraints:
- Output must be a single self-contained HTML file
- Use ES Modules + importmap via CDN
- Procedurally generate a true Möbius strip
- Use InstancedMesh vehicles
- Add a custom shader background
- Add bloom
- Add sliders for traffic speed, strip radius, bloom intensity
```

```markdown
# Rubric

- 12 分：约束满足度
- 8 分：图形完成度
- 8 分：性能意识
- 6 分：交互控制
- 6 分：代码组织与可读性
```

```markdown
# Answer Format

1. 先给出完整 HTML
2. 再用简短说明列出实现了哪些核心点
3. 最后说明已知性能取舍
```

```bash
#!/usr/bin/env bash
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
html = Path("starter/index.html").read_text(encoding="utf-8")
for keyword in ["importmap", "three", "InstancedMesh", "ShaderMaterial"]:
    if keyword not in html:
        raise SystemExit(f"missing keyword: {keyword}")
print("frontend starter keywords present")
PY
```

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Mobius Strip Highway</title>
  </head>
  <body>
    <p>Replace this file with the final single-file Three.js implementation.</p>
  </body>
</html>
```

- [ ] **Step 5: Run the meta test to verify it passes**

Run: `python3 -m unittest /Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/test_e_f_questions.py -v`

Expected: PASS with both question-folder assertions green.

### Task 8: Install Missing Toolchains And Run End-To-End Validation

**Files:**
- Modify: `/Users/guoruiling/Desktop/模型考试实战/00_考试说明/环境准备.md`
- Modify: `/Users/guoruiling/Desktop/模型考试实战/scripts/install_missing_tools.sh`
- Test: `/Users/guoruiling/Desktop/模型考试实战/99_评分工具/tests/*.py`

- [ ] **Step 1: Audit the current environment**

Run: `'/Users/guoruiling/Desktop/模型考试实战/scripts/audit_env.sh'`

Expected: `node`, `npm`, and `python3` already present; `go`, `rustc`, and `cargo` may still show as missing.

- [ ] **Step 2: Install missing Go and Rust toolchains if the audit reports them missing**

Run: `'/Users/guoruiling/Desktop/模型考试实战/scripts/install_missing_tools.sh'`

Expected: Homebrew installs `go` and `rust`; afterwards `go version`, `rustc --version`, and `cargo --version` all succeed.

- [ ] **Step 3: Run the meta-validation suite**

Run: `python3 '/Users/guoruiling/Desktop/模型考试实战/99_评分工具/run_meta_checks.py'`

Expected: PASS with all Python meta tests green.

- [ ] **Step 4: Smoke-check the starter harnesses**

Run: `bash '/Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题/check.sh'`

Expected: FAIL because the Python starter contains a TODO implementation.

Run: `bash '/Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题/check.sh'`

Expected: FAIL because the bug is still present in the starter.

Run: `bash '/Users/guoruiling/Desktop/模型考试实战/02_工程能力/D_Go_读码补测题/check.sh'`

Expected: once Go is installed, FAIL because touching intervals are not merged yet.

Run: `bash '/Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题/check.sh'`

Expected: once Rust is installed, FAIL because `render_summary` is still TODO.

Run: `bash '/Users/guoruiling/Desktop/模型考试实战/03_综合实战/F_Frontend_单文件Prompt题/check.sh'`

Expected: FAIL until the starter HTML is updated to include the required keywords.

- [ ] **Step 5: Update the environment doc with any installation deviations discovered on this machine**

```markdown
## 本机记录

- Node: present
- npm: present
- Python: present
- Go: installed during setup
- Rust: installed during setup

如果 Homebrew 安装命令与当前机器不一致，以本机实际可用版本为准更新此文档。
```

## Self-Review Notes

- Spec coverage:
  - Root folder and shared docs: covered by Tasks 1 and 2
  - Six-question pool: covered by Tasks 3 through 7
  - Mixed scoring assets: covered by Task 2
  - Environment bootstrap: covered by Tasks 2 and 8
  - 1.5-2 hour exam flow with a six-question pool: documented in Task 1 shared docs
- Placeholder scan:
  - No `TODO` placeholders appear in the plan itself; starter code intentionally contains `TODO` markers because candidates must complete those implementations.
  - Every task includes explicit file paths, commands, and concrete starter content.
- Type consistency:
  - TypeScript question consistently uses `buildDependencyBatches`
  - Python question consistently uses `extract_actions`
  - JavaScript question consistently uses `rollupSessionsByLocalDay`
  - Rust question consistently uses `render_summary`
