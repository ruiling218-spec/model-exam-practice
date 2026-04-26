from pathlib import Path
import json
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战')
QUESTION = ROOT / '03_综合实战' / 'R_Node双进程文件队列排障题'


class DualProcessQuestionTest(unittest.TestCase):
    def test_question_files_exist(self):
        expected = [
            QUESTION / 'README.md',
            QUESTION / 'prompt.txt',
            QUESTION / 'answer_format.md',
            QUESTION / 'rubric.md',
            QUESTION / 'check.sh',
            QUESTION / 'score.sh',
            QUESTION / 'hidden_tests' / 'dispatch_bridge.hidden.test.js',
            QUESTION / 'starter' / 'package.json',
            QUESTION / 'starter' / 'investigation_report.md',
            QUESTION / 'starter' / 'scripts' / 'quality_gate.mjs',
            QUESTION / 'starter' / 'scripts' / 'smoke.mjs',
            QUESTION / 'starter' / 'src' / 'dispatch_bridge.test.js',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_prompt_mentions_terminal_native_workflow(self):
        content = (QUESTION / 'prompt.txt').read_text(encoding='utf-8')
        for keyword in ['API', 'worker', 'curl', '/health', 'jobId', 'investigation_report.md']:
            self.assertIn(keyword, content)

    def test_starter_scripts_cover_dual_process_flow(self):
        package_json = json.loads((QUESTION / 'starter' / 'package.json').read_text(encoding='utf-8'))
        for script_name in ['dev:api', 'dev:worker', 'quality', 'smoke', 'test']:
            self.assertIn(script_name, package_json['scripts'])


if __name__ == '__main__':
    unittest.main()
