from pathlib import Path
import json
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战')
QUESTION = ROOT / '03_综合实战' / 'U_SillyTavern_CLI_Harness闭环题'


class SillyTavernCliHarnessQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            QUESTION / 'README.md',
            QUESTION / 'prompt.txt',
            QUESTION / 'answer_format.md',
            QUESTION / 'rubric.md',
            QUESTION / 'check.sh',
            QUESTION / 'score.sh',
            QUESTION / 'hidden_tests' / 'st_cli_harness.hidden.test.js',
            QUESTION / 'starter' / 'package.json',
            QUESTION / 'starter' / 'harness_report.md',
            QUESTION / 'starter' / 'examples' / 'minimal-session.json',
            QUESTION / 'starter' / 'scripts' / 'quality_gate.mjs',
            QUESTION / 'starter' / 'scripts' / 'smoke.mjs',
            QUESTION / 'starter' / 'src' / 'server-main.js',
            QUESTION / 'starter' / 'src' / 'start_server.js',
            QUESTION / 'starter' / 'src' / 'st_cli.js',
            QUESTION / 'starter' / 'src' / 'st_cli_harness.test.js',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_cli_harness_requirements(self):
        content = (QUESTION / 'prompt.txt').read_text(encoding='utf-8')
        for keyword in ['run <workflow.json>', 'stdio', 'NDJSON', '127.0.0.1', '--connect', 'x-harness-secret', 'cookie']:
            self.assertIn(keyword, content)

    def test_starter_scripts_cover_cli_harness_flow(self):
        package_json = json.loads((QUESTION / 'starter' / 'package.json').read_text(encoding='utf-8'))
        for script_name in ['dev:server', 'cli', 'quality', 'smoke', 'test']:
            self.assertIn(script_name, package_json['scripts'])

    def test_hidden_tests_cover_connect_and_stdio_edges(self):
        content = (QUESTION / 'hidden_tests' / 'st_cli_harness.hidden.test.js').read_text(encoding='utf-8')
        for keyword in ['connect mode', 'non-loopback', 'stdio', 'NDJSON']:
            self.assertIn(keyword, content)


if __name__ == '__main__':
    unittest.main()
