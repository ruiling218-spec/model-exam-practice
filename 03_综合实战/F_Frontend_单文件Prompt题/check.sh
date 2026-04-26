#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
target="${1:-starter/index.html}"
python3 - "$target" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
if not path.exists():
    raise SystemExit(f"missing file: {path}")

html = path.read_text(encoding="utf-8")
html_lower = html.lower()

for keyword in ["importmap", "three", "InstancedMesh"]:
    if keyword not in html:
        raise SystemExit(f"missing keyword: {keyword}")

if "mobius" not in html_lower and "möbius" not in html_lower:
    raise SystemExit("missing keyword: mobius")

if "BufferGeometry" not in html and "ParametricGeometry" not in html:
    raise SystemExit("missing geometry construction keyword")

slider_count = len(re.findall(r'type\s*=\s*["\']range["\']', html, flags=re.IGNORECASE))
if slider_count < 3:
    raise SystemExit(f"expected at least 3 sliders, found {slider_count}")

bonus_hits = [keyword for keyword in ["ShaderMaterial", "bloom", "UnrealBloomPass"] if keyword in html]
print(f"frontend baseline checks passed for {path} (bonus hints: {', '.join(bonus_hits) or 'none'})")
PY
