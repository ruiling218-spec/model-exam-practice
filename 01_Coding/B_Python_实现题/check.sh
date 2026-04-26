#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/starter"
python3 -m unittest discover -s tests -v
