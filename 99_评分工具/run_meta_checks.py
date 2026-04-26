from pathlib import Path
import subprocess
import sys


def main() -> int:
    test_dir = Path(__file__).resolve().parent / "tests"
    result = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", str(test_dir), "-v"],
        check=False,
    )
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
