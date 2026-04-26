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
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8").lower()
        self.assertIn("minimal fix", prompt)
        self.assertIn("timezone", prompt)
        self.assertIn("previous or next local day", prompt)

    def test_answer_format_requires_bug_identification(self):
        answer_format = (ROOT / "answer_format.md").read_text(encoding="utf-8")
        self.assertIn("定位到的 bug", answer_format)

    def test_first_starter_case_now_crosses_the_utc_day_boundary(self):
        tests = (ROOT / "starter" / "src" / "rollup_sessions.test.js").read_text(encoding="utf-8")
        self.assertIn("offset is positive", tests)
        self.assertIn("2026-04-04T16:30:00Z", tests)
        self.assertIn("2026-04-05T02:00:00Z", tests)
        self.assertIn("480", tests)


if __name__ == "__main__":
    unittest.main()
