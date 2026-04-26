from pathlib import Path
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战/02_工程能力/J_线上兼容重构题')


class OnlineCompatibleRefactorQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / 'README.md',
            ROOT / 'prompt.txt',
            ROOT / 'rubric.md',
            ROOT / 'answer_format.md',
            ROOT / 'check.sh',
            ROOT / 'starter' / 'package.json',
            ROOT / 'starter' / 'src' / 'build_release_rollup.js',
            ROOT / 'starter' / 'src' / 'render_release_rollup_cli.js',
            ROOT / 'starter' / 'src' / 'build_release_rollup_widget.js',
            ROOT / 'starter' / 'src' / 'release_rollup.contract.test.js',
            ROOT / 'starter' / 'src' / 'release_rollup.renderers.test.js',
            ROOT / 'starter' / 'scripts' / 'quality_gate.mjs',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_compatibility_constraints(self):
        prompt = (ROOT / 'prompt.txt').read_text(encoding='utf-8')
        for keyword in ['public API', 'warning strings', 'warning order', 'CLI and widget contracts', 'Do not mutate caller-owned input arrays']:
            self.assertIn(keyword, prompt)

    def test_starter_tests_cover_warning_order_and_renderers(self):
        tests = (ROOT / 'starter' / 'src' / 'release_rollup.contract.test.js').read_text(encoding='utf-8')
        render_tests = (ROOT / 'starter' / 'src' / 'release_rollup.renderers.test.js').read_text(encoding='utf-8')
        for keyword in ['exact summary, warning order, and owner ranking', 'does not mutate caller-owned input order']:
            self.assertIn(keyword, tests)
        for keyword in ['exact CLI summary contract', 'exact dashboard widget payload']:
            self.assertIn(keyword, render_tests)


if __name__ == '__main__':
    unittest.main()
