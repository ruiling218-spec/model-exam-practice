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

    def test_docs_define_warning_format(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
        answer_format = (ROOT / "answer_format.md").read_text(encoding="utf-8")
        rubric = (ROOT / "rubric.md").read_text(encoding="utf-8")

        for content in [readme, prompt]:
            self.assertIn("Missing owner for: <text>", content)
            self.assertIn("Missing due date for: <text>", content)

        self.assertIn("精确字符串格式", answer_format)
        self.assertIn("文案格式", rubric)


if __name__ == "__main__":
    unittest.main()
