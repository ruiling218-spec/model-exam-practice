#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:-$ROOT/starter/index.html}"

if [[ ! -s "$TARGET" ]]; then
  echo "missing html target: $TARGET" >&2
  exit 1
fi

python3 - "$TARGET" <<'PY'
from pathlib import Path
import re
import sys

text = Path(sys.argv[1]).read_text(encoding="utf-8")

def require(ok: bool, message: str) -> None:
    if not ok:
        raise SystemExit(message)

require("importmap" in text and "three" in text.lower(), "missing three importmap")
require("requestAnimationFrame" in text, "missing animation loop")

status_tokens = {
    token.lower()
    for token in re.findall(
        r"\b(arriving|docking|loading|unloading|departing|assigned|inTransit|stacked|idle|moving|returning|targeting|lifting|dropping)\b",
        text,
        flags=re.IGNORECASE,
    )
}
require(len(status_tokens) >= 3, "missing explicit state vocabulary")

has_task_queue = bool(re.search(r"\b(pendingTasks|taskQueue|activeTasks|scheduler)\b", text))
has_task_mutation = bool(re.search(r"\.(push|shift|splice|filter)\(", text))
require(has_task_queue and has_task_mutation, "missing task queue structure")

has_selection_state = bool(re.search(r"\b(selectedEntity|selectedId|selectionState)\b", text))
has_pointer_binding = bool(re.search(r"addEventListener\(\s*['\"](click|pointerdown)", text))
has_picking_strategy = bool(re.search(r"\b(Raycaster|raycaster|picking)\b", text))
require(
    has_selection_state and has_pointer_binding and has_picking_strategy,
    "missing picking / selection structure",
)

require(len(text.splitlines()) >= 80, "html is too short to plausibly contain the required systems")
PY

echo "port single-file baseline checks passed"
