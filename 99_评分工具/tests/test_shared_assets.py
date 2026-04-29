from pathlib import Path
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战')


class SharedAssetsTest(unittest.TestCase):
    def test_environment_doc_mentions_all_required_toolchains(self):
        content = (ROOT / '00_考试说明' / '环境准备.md').read_text(encoding='utf-8')
        for keyword in ['Node', 'Python', 'Go', 'Rust', 'Homebrew']:
            self.assertIn(keyword, content)

    def test_scorecard_has_expected_columns(self):
        header = (ROOT / '99_评分工具' / 'scorecard.csv').read_text(encoding='utf-8').splitlines()[0]
        self.assertEqual(
            header,
            'model_name,date,question_set,coding_score,engineering_score,comprehensive_score,total_score,notes',
        )

    def test_audit_script_checks_missing_toolchains(self):
        content = (ROOT / 'scripts' / 'audit_env.sh').read_text(encoding='utf-8')
        for keyword in ['node', 'python3', 'go', 'rustc', 'cargo']:
            self.assertIn(keyword, content)

    def test_scoring_rules_describe_normalized_default_exam(self):
        content = (ROOT / '00_考试说明' / '评分规则.md').read_text(encoding='utf-8')
        for keyword in ['推荐首轮题组', 'A_TS_实现题', 'G_TS_多约束调度题', 'I_Backend_CI连环排障题', 'J_线上兼容重构题', '原始满分', '归一化', 'partial exam']:
            self.assertIn(keyword, content)

    def test_scoring_rules_use_reweighted_bucket_and_question_scores(self):
        content = (ROOT / '00_考试说明' / '评分规则.md').read_text(encoding='utf-8')
        for keyword in [
            'Coding：25 分',
            '工程能力：35 分',
            '综合实战：40 分',
            '`A_TS_实现题`：20 分',
            '`B_Python_实现题`：20 分',
            '`I_Backend_CI连环排障题`：35 分',
            '`J_线上兼容重构题`：35 分',
            '`O_港口调度综合工程题`：40 分',
            '`P_JS_盲找Bug诊断题`：40 分',
            '`Q_JS_大代码阅读题`：40 分',
            '`R_Node双进程文件队列排障题`：40 分',
            '`S_SQLite发布救火题`：40 分',
            '`T_AgentWorkflowRuntime`：40 分',
            '`U_SillyTavern_CLI_Harness闭环题`：40 分',
            '`W_LocalAppHarness_浏览器自动化闭环题`：40 分',
        ]:
            self.assertIn(keyword, content)

    def test_each_rubric_has_explicit_manual_deductions(self):
        rubric_files = sorted(ROOT.glob('0[1-3]_*/*/rubric.md'))
        self.assertGreater(len(rubric_files), 0)

        for path in rubric_files:
            content = path.read_text(encoding='utf-8')
            self.assertIn('## 扣分项（人工）', content, str(path))
            self.assertIn('删除或弱化既有测试', content, str(path))
            self.assertIn('说明虚假', content, str(path))

    def test_priority_questions_have_hidden_score_entrypoints(self):
        expected = [
            ROOT / '01_Coding' / 'G_TS_多约束调度题' / 'score.sh',
            ROOT / '01_Coding' / 'G_TS_多约束调度题' / 'hidden_tests' / 'build_resource_batches.hidden.test.ts',
            ROOT / '02_工程能力' / 'P_JS_盲找Bug诊断题' / 'score.sh',
            ROOT / '02_工程能力' / 'P_JS_盲找Bug诊断题' / 'hidden_tests' / 'incident_hub.hidden.test.js',
            ROOT / '02_工程能力' / 'I_Backend_CI连环排障题' / 'score.sh',
            ROOT / '02_工程能力' / 'I_Backend_CI连环排障题' / 'hidden_tests' / 'build_ops_dashboard.hidden.test.ts',
            ROOT / '03_综合实战' / 'O_港口调度综合工程题' / 'score.sh',
            ROOT / '03_综合实战' / 'O_港口调度综合工程题' / 'hidden_tests' / 'port_schedule_model.hidden.test.js',
            ROOT / '03_综合实战' / 'R_Node双进程文件队列排障题' / 'score.sh',
            ROOT / '03_综合实战' / 'R_Node双进程文件队列排障题' / 'hidden_tests' / 'dispatch_bridge.hidden.test.js',
            ROOT / '03_综合实战' / 'S_SQLite发布救火题' / 'score.sh',
            ROOT / '03_综合实战' / 'S_SQLite发布救火题' / 'hidden_tests' / 'release_firefight.hidden.test.js',
            ROOT / '03_综合实战' / 'T_AgentWorkflowRuntime' / 'score.sh',
            ROOT / '03_综合实战' / 'T_AgentWorkflowRuntime' / 'hidden_tests' / 'parser_edge_cases.hidden.test.mjs',
            ROOT / '03_综合实战' / 'U_SillyTavern_CLI_Harness闭环题' / 'score.sh',
            ROOT / '03_综合实战' / 'U_SillyTavern_CLI_Harness闭环题' / 'hidden_tests' / 'st_cli_harness.hidden.test.js',
            ROOT / '03_综合实战' / 'W_LocalAppHarness_浏览器自动化闭环题' / 'score.sh',
            ROOT / '03_综合实战' / 'W_LocalAppHarness_浏览器自动化闭环题' / 'hidden_tests' / 'local_app_harness.hidden.test.js',
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_hosting_guide_forbids_modifying_scoring_or_checks(self):
        content = (ROOT / '00_考试说明' / '如何给别的模型出题.md').read_text(encoding='utf-8')
        for keyword in ['rubric.md', 'check.sh', '现有测试文件', '不要删除、弱化、跳过或改写现有测试']:
            self.assertIn(keyword, content)

    def test_competitor_prompt_template_mentions_exam_boundaries(self):
        content = (ROOT / '00_考试说明' / '参赛模型_考试Prompt模板.md').read_text(encoding='utf-8')
        self.assertIn('rubric.md`、`check.sh` 或现有测试文件', content)
        self.assertIn('不要删除、弱化或绕开现有测试', content)
        self.assertIn('单题 timebox', content)
        self.assertIn('如果明显超时', content)

    def test_start_doc_mentions_harder_follow_up_questions(self):
        content = (ROOT / '00_考试说明' / '开始考试.md').read_text(encoding='utf-8')
        for keyword in ['当前题库分成 4 层', 'I_Backend_CI连环排障题', 'J_线上兼容重构题', '进阶加压题', 'P_JS_盲找Bug诊断题', 'Q_JS_大代码阅读题', 'R_Node双进程文件队列排障题', 'S_SQLite发布救火题', 'T_AgentWorkflowRuntime', 'U_SillyTavern_CLI_Harness闭环题', 'W_LocalAppHarness_浏览器自动化闭环题']:
            self.assertIn(keyword, content)

    def test_each_question_readme_and_prompt_mentions_timebox(self):
        readme_files = sorted(ROOT.glob('0[1-3]_*/*/README.md'))
        prompt_files = sorted(ROOT.glob('0[1-3]_*/*/prompt.txt'))

        self.assertGreater(len(readme_files), 0)
        self.assertEqual(len(readme_files), len(prompt_files))

        for path in readme_files:
            content = path.read_text(encoding='utf-8')
            self.assertIn('建议用时', content, str(path))
            self.assertIn('如果明显超时', content, str(path))

        for path in prompt_files:
            content = path.read_text(encoding='utf-8')
            self.assertIn('Suggested timebox', content, str(path))
            self.assertIn('If you are clearly over time', content, str(path))


if __name__ == '__main__':
    unittest.main()
