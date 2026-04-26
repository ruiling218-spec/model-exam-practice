from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/01_Coding/G_TS_多约束调度题")


class HardTypeScriptQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "package.json",
            ROOT / "starter" / "tsconfig.json",
            ROOT / "starter" / "src" / "build_resource_batches.ts",
            ROOT / "starter" / "src" / "build_resource_batches.test.ts",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_multi_constraint_batching(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        for keyword in ["resource", "Duplicate task id", "continue scanning later tasks"]:
            self.assertIn(keyword, prompt)

    def test_starter_tests_cover_skip_continue_behavior(self):
        tests = (ROOT / "starter" / "src" / "build_resource_batches.test.ts").read_text(encoding="utf-8")
        for keyword in [
            "duplicate task ids",
            "resource constraints",
            "multi-level dependency chains",
            "oversized runnable task",
        ]:
            self.assertIn(keyword, tests)


if __name__ == "__main__":
    unittest.main()
