from pathlib import Path
import unittest

ROOT = Path("/Users/guoruiling/Desktop/模型考试实战")
ENGINEERING_ROOT = ROOT / "02_工程能力"
COMPREHENSIVE_ROOT = ROOT / "03_综合实战"
DOCX_PATH = ROOT / "模型考试.docx"


class FrontendSpecialQuestionsTest(unittest.TestCase):
    def test_k_question_files_exist(self):
        question_root = COMPREHENSIVE_ROOT / "K_港口调度单文件题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "index.html",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_l_question_files_exist(self):
        question_root = ENGINEERING_ROOT / "L_ThreeJS_继承改造题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "index.html",
            question_root / "starter" / "src" / "build_yard_snapshot.js",
            question_root / "starter" / "src" / "yard_snapshot.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_m_question_files_exist(self):
        question_root = ENGINEERING_ROOT / "M_ThreeJS_调试排错题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "index.html",
            question_root / "starter" / "src" / "build_ops_scene_snapshot.js",
            question_root / "starter" / "src" / "ops_scene_snapshot.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_n_question_files_exist(self):
        question_root = COMPREHENSIVE_ROOT / "N_模拟器控制台题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "index.html",
            question_root / "starter" / "src" / "create_control_console_model.js",
            question_root / "starter" / "src" / "control_console_model.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_o_question_files_exist(self):
        question_root = COMPREHENSIVE_ROOT / "O_港口调度综合工程题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "index.html",
            question_root / "starter" / "src" / "create_port_schedule_model.js",
            question_root / "starter" / "src" / "port_schedule_model.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_p_question_files_exist(self):
        question_root = ENGINEERING_ROOT / "P_JS_盲找Bug诊断题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "diagnosis_report.md",
            question_root / "starter" / "src" / "create_incident_hub.js",
            question_root / "starter" / "src" / "incident_hub.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_q_question_files_exist(self):
        question_root = ENGINEERING_ROOT / "Q_JS_大代码阅读题"
        expected = [
            question_root / "README.md",
            question_root / "prompt.txt",
            question_root / "rubric.md",
            question_root / "answer_format.md",
            question_root / "check.sh",
            question_root / "starter" / "package.json",
            question_root / "starter" / "behavior_answers.json",
            question_root / "starter" / "src" / "normalize_dispatch_records.js",
            question_root / "starter" / "src" / "dispatch_policy_registry.js",
            question_root / "starter" / "src" / "build_review_queue.js",
            question_root / "starter" / "src" / "build_dispatch_timeline.js",
            question_root / "starter" / "src" / "build_dispatch_digest.js",
            question_root / "starter" / "src" / "build_dispatch_workspace.js",
            question_root / "starter" / "src" / "dispatch_workspace.test.js",
        ]
        missing = [str(path) for path in expected if not path.exists()]
        self.assertEqual(missing, [])

    def test_docx_focuses_on_one_scene_prompt_and_three_starter_questions(self):
        text = DOCX_PATH.read_bytes()
        self.assertTrue(text)

        plain_text = ROOT.joinpath("tmp", "docs", "docx_recheck.txt")
        # The conversion itself is verified outside unittest; this test only asserts
        # the committed text snapshot content once it exists.
        self.assertTrue(plain_text.exists(), "expected extracted DOCX snapshot")
        snapshot = plain_text.read_text(encoding="utf-8")

        self.assertIn("港口调度单文件题", snapshot)
        self.assertIn("ThreeJS 继承改造题", snapshot)
        self.assertIn("ThreeJS 调试排错题", snapshot)
        self.assertIn("模拟器控制台题", snapshot)
        self.assertNotIn("Möbius Strip Highway", snapshot)
        self.assertNotIn("Golden Gate Bridge", snapshot)

    def test_k_check_uses_structural_validation_not_only_keyword_grep(self):
        content = (
            COMPREHENSIVE_ROOT / "K_港口调度单文件题" / "check.sh"
        ).read_text(encoding="utf-8")
        self.assertIn('python3 - "$TARGET"', content)
        self.assertIn('requestAnimationFrame', content)
        self.assertIn('pendingTasks', content)
        self.assertIn('selectedEntity', content)

    def test_l_quality_gate_enforces_original_tests_and_regression_growth(self):
        content = (
            ENGINEERING_ROOT
            / "L_ThreeJS_继承改造题"
            / "starter"
            / "scripts"
            / "quality_gate.mjs"
        ).read_text(encoding="utf-8")
        self.assertIn('minimumTestCount', content)
        self.assertIn('busy-only mode filters idle vehicles', content)
        self.assertIn('hidden filtered-out selections', content)

    def test_m_quality_gate_enforces_original_tests_and_regression_growth(self):
        content = (
            ENGINEERING_ROOT
            / "M_ThreeJS_调试排错题"
            / "starter"
            / "scripts"
            / "quality_gate.mjs"
        ).read_text(encoding="utf-8")
        self.assertIn('minimumTestCount', content)
        self.assertIn('night active beacons stay visually readable', content)
        self.assertIn('picking ignores invalid hits', content)

    def test_n_quality_gate_checks_model_fields_and_regression_growth(self):
        content = (
            COMPREHENSIVE_ROOT
            / "N_模拟器控制台题"
            / "starter"
            / "scripts"
            / "quality_gate.mjs"
        ).read_text(encoding="utf-8")
        self.assertIn('minimumTestCount', content)
        self.assertIn('severityFilter', content)
        self.assertIn('entityTypeFilter', content)
        self.assertIn('updateCostMs', content)

    def test_n_starter_keeps_entity_inspector_incomplete(self):
        content = (
            COMPREHENSIVE_ROOT
            / "N_模拟器控制台题"
            / "starter"
            / "src"
            / "create_control_console_model.js"
        ).read_text(encoding="utf-8")
        self.assertNotIn('statusTone', content)
        self.assertNotIn('inspectorSummary', content)

    def test_p_quality_gate_requires_diagnosis_and_regression_growth(self):
        content = (
            ENGINEERING_ROOT
            / "P_JS_盲找Bug诊断题"
            / "starter"
            / "scripts"
            / "quality_gate.mjs"
        ).read_text(encoding="utf-8")
        self.assertIn("diagnosis_report.md", content)
        self.assertIn("expected at least 6 tests", content)
        self.assertIn("backlog replay keeps the hand-off event", content)

    def test_q_quality_gate_checks_behavior_answers_and_code_scale(self):
        content = (
            ENGINEERING_ROOT
            / "Q_JS_大代码阅读题"
            / "starter"
            / "scripts"
            / "quality_gate.mjs"
        ).read_text(encoding="utf-8")
        self.assertIn("behavior_answers.json", content)
        self.assertIn("totalSourceLines", content)
        self.assertIn("handoff-only focus mode stays consistent", content)

    def test_exam_docs_mention_p_and_q(self):
        start_exam = (ROOT / "00_考试说明" / "开始考试.md").read_text(encoding="utf-8")
        scoring = (ROOT / "00_考试说明" / "评分规则.md").read_text(encoding="utf-8")
        self.assertIn("P_JS_盲找Bug诊断题", start_exam)
        self.assertIn("Q_JS_大代码阅读题", start_exam)
        self.assertIn("P_JS_盲找Bug诊断题", scoring)
        self.assertIn("Q_JS_大代码阅读题", scoring)


if __name__ == "__main__":
    unittest.main()
