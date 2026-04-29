from pathlib import Path
import json
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战')
QUESTION = ROOT / '03_综合实战' / 'W_LocalAppHarness_浏览器自动化闭环题'


class LocalAppHarnessQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            QUESTION / 'README.md',
            QUESTION / 'prompt.txt',
            QUESTION / 'answer_format.md',
            QUESTION / 'rubric.md',
            QUESTION / 'check.sh',
            QUESTION / 'score.sh',
            QUESTION / 'hidden_tests' / 'local_app_harness.hidden.test.js',
            QUESTION / 'starter' / 'package.json',
            QUESTION / 'starter' / 'harness_report.md',
            QUESTION / 'starter' / 'examples' / 'checkout-scenario.json',
            QUESTION / 'starter' / 'scripts' / 'quality_gate.mjs',
            QUESTION / 'starter' / 'scripts' / 'smoke.mjs',
            QUESTION / 'starter' / 'src' / 'start_app.js',
            QUESTION / 'starter' / 'src' / 'web_app.js',
            QUESTION / 'starter' / 'src' / 'harness_cli.js',
            QUESTION / 'starter' / 'src' / 'harness_cli.test.js',
            QUESTION / 'starter' / 'src' / 'public' / 'index.html',
            QUESTION / 'starter' / 'src' / 'public' / 'app.js',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_browser_harness_requirements(self):
        content = (QUESTION / 'prompt.txt').read_text(encoding='utf-8')
        for keyword in ['Playwright', 'run <scenario.json>', 'stdio', 'replay', 'NDJSON', 'trace', 'screenshot', '127.0.0.1']:
            self.assertIn(keyword, content)

    def test_starter_scripts_cover_browser_harness_flow(self):
        package_json = json.loads((QUESTION / 'starter' / 'package.json').read_text(encoding='utf-8'))
        for script_name in ['dev:app', 'cli', 'install:browsers', 'quality', 'smoke', 'test']:
            self.assertIn(script_name, package_json['scripts'])

    def test_hidden_tests_cover_protocol_replay_and_failure_artifacts(self):
        content = (QUESTION / 'hidden_tests' / 'local_app_harness.hidden.test.js').read_text(encoding='utf-8')
        for keyword in ['protocol errors', 'NDJSON', 'failure trace', 'screenshot', 'replay']:
            self.assertIn(keyword, content)


if __name__ == '__main__':
    unittest.main()
