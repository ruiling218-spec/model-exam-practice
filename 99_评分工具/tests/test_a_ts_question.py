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
            ROOT / "starter" / "tsconfig.json",
            ROOT / "starter" / "src" / "build_dependency_batches.ts",
            ROOT / "starter" / "src" / "build_dependency_batches.test.ts",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_the_core_function(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("buildDependencyBatches", prompt)
        self.assertIn("dependency cycle", prompt.lower())

    def test_docs_explain_oversized_single_task_rule(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("maxBatchPoints", readme)
        self.assertIn("单独占用一个批次", readme)
        self.assertIn("exceeds `maxBatchPoints`", prompt)

    def test_starter_tests_cover_core_edge_cases(self):
        tests = (ROOT / "starter" / "src" / "build_dependency_batches.test.ts").read_text(encoding="utf-8")
        for keyword in [
            "empty task list",
            "same-layer tasks across multiple batches",
            "multi-level dependency chains with branching",
            "oversized runnable task",
        ]:
            self.assertIn(keyword, tests)


if __name__ == "__main__":
    unittest.main()
