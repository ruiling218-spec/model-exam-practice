from pathlib import Path
import unittest

ROOT = Path('/Users/guoruiling/Desktop/模型考试实战')

EXPECTED_DIRS = [
    ROOT / '00_考试说明',
    ROOT / '01_Coding' / 'A_TS_实现题',
    ROOT / '01_Coding' / 'B_Python_实现题',
    ROOT / '01_Coding' / 'G_TS_多约束调度题',
    ROOT / '02_工程能力' / 'C_JS_修Bug题',
    ROOT / '02_工程能力' / 'D_Go_读码补测题',
    ROOT / '02_工程能力' / 'H_JS_进阶修Bug题',
    ROOT / '02_工程能力' / 'I_Backend_CI连环排障题',
    ROOT / '02_工程能力' / 'J_线上兼容重构题',
    ROOT / '02_工程能力' / 'L_ThreeJS_继承改造题',
    ROOT / '02_工程能力' / 'M_ThreeJS_调试排错题',
    ROOT / '02_工程能力' / 'P_JS_盲找Bug诊断题',
    ROOT / '02_工程能力' / 'Q_JS_大代码阅读题',
    ROOT / '03_综合实战' / 'E_Rust_CLI交付题',
    ROOT / '03_综合实战' / 'F_Frontend_单文件Prompt题',
    ROOT / '03_综合实战' / 'K_港口调度单文件题',
    ROOT / '03_综合实战' / 'N_模拟器控制台题',
    ROOT / '03_综合实战' / 'O_港口调度综合工程题',
    ROOT / '03_综合实战' / 'R_Node双进程文件队列排障题',
    ROOT / '03_综合实战' / 'S_SQLite发布救火题',
    ROOT / '03_综合实战' / 'T_AgentWorkflowRuntime',
    ROOT / '03_综合实战' / 'U_SillyTavern_CLI_Harness闭环题',
    ROOT / '03_综合实战' / 'W_LocalAppHarness_浏览器自动化闭环题',
    ROOT / '99_评分工具' / 'tests',
    ROOT / 'scripts',
]

EXPECTED_FILES = [
    ROOT / '00_考试说明' / '开始考试.md',
    ROOT / '00_考试说明' / '如何给别的模型出题.md',
    ROOT / '00_考试说明' / '评分规则.md',
    ROOT / '99_评分工具' / 'run_meta_checks.py',
]


class RootLayoutTest(unittest.TestCase):
    def test_expected_dirs_exist(self):
        missing = [str(path) for path in EXPECTED_DIRS if not path.exists()]
        self.assertEqual(missing, [])

    def test_expected_files_exist(self):
        missing = [str(path) for path in EXPECTED_FILES if not path.exists()]
        self.assertEqual(missing, [])


if __name__ == '__main__':
    unittest.main()
