from pathlib import Path
import subprocess
import tempfile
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

    def test_frontend_prompt_keeps_bonus_polish_optional(self):
        prompt = (ROOT / "F_Frontend_单文件Prompt题" / "prompt.txt").read_text(encoding="utf-8")
        self.assertIn("InstancedMesh vehicles", prompt)
        self.assertIn("3 meaningful sliders", prompt)
        self.assertIn("Bonus polish", prompt)

    def test_frontend_check_script_accepts_custom_html_path(self):
        fe_root = ROOT / "F_Frontend_单文件Prompt题"
        html = """<!doctype html>
<html>
  <head>
    <script type=\"importmap\">{\"imports\": {\"three\": \"https://cdn.example.com/three.module.js\"}}</script>
  </head>
  <body>
    <input type=\"range\" />
    <input type=\"range\" />
    <input type=\"range\" />
    <script>
      const label = \"mobius\";
      const geometry = \"BufferGeometry\";
      const vehicleKind = \"InstancedMesh\";
    </script>
  </body>
</html>
"""
        with tempfile.TemporaryDirectory() as tmpdir:
            candidate = Path(tmpdir) / "candidate.html"
            candidate.write_text(html, encoding="utf-8")
            result = subprocess.run(
                ["bash", str(fe_root / "check.sh"), str(candidate)],
                capture_output=True,
                text=True,
            )
        self.assertEqual(result.returncode, 0, msg=result.stderr or result.stdout)
        self.assertIn("frontend baseline checks passed", result.stdout)


if __name__ == "__main__":
    unittest.main()
