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
        prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8").lower()
        self.assertIn("table-driven", prompt)
        self.assertIn("touching intervals", prompt)


if __name__ == "__main__":
    unittest.main()
