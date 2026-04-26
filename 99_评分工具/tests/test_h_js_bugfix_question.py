from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战/02_工程能力/H_JS_进阶修Bug题")


class HardJsBugfixQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / "README.md",
            ROOT / "prompt.txt",
            ROOT / "rubric.md",
            ROOT / "answer_format.md",
            ROOT / "check.sh",
            ROOT / "starter" / "package.json",
            ROOT / "starter" / "src" / "rollup_weekly_sessions.js",
            ROOT / "starter" / "src" / "rollup_weekly_sessions.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_local_week_and_mutation(self):
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8").lower()
        self.assertIn("local week", prompt)
        self.assertIn("mutating caller-owned input arrays", prompt)
        self.assertIn("two regression tests", prompt)

    def test_starter_tests_cover_week_boundary_and_input_mutation(self):
        tests = (ROOT / "starter" / "src" / "rollup_weekly_sessions.test.js").read_text(encoding="utf-8")
        for keyword in ["same previous local week", "does not mutate input order"]:
            self.assertIn(keyword, tests)


if __name__ == "__main__":
    unittest.main()
