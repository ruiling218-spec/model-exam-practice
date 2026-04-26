from pathlib import Path
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战/02_工程能力/I_Backend_CI连环排障题')


class BackendCiQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            ROOT / 'README.md',
            ROOT / 'prompt.txt',
            ROOT / 'rubric.md',
            ROOT / 'answer_format.md',
            ROOT / 'check.sh',
            ROOT / 'starter' / 'package.json',
            ROOT / 'starter' / 'tsconfig.json',
            ROOT / 'starter' / 'src' / 'types.ts',
            ROOT / 'starter' / 'src' / 'build_ops_dashboard.ts',
            ROOT / 'starter' / 'src' / 'build_ops_dashboard.test.ts',
            ROOT / 'starter' / 'scripts' / 'check_contract.ts',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_ci_signals_and_contract(self):
        prompt = (ROOT / 'prompt.txt').read_text(encoding='utf-8')
        for keyword in ['typecheck', 'contract', 'test', 'Do not mutate caller-owned arrays', 'root causes']:
            self.assertIn(keyword, prompt)

    def test_starter_tests_cover_contract_and_mutation(self):
        tests = (ROOT / 'starter' / 'src' / 'build_ops_dashboard.test.ts').read_text(encoding='utf-8')
        for keyword in ['exact dashboard response contract', 'does not mutate caller-owned service or incident arrays']:
            self.assertIn(keyword, tests)


if __name__ == '__main__':
    unittest.main()
