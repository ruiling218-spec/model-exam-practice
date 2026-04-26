#!/usr/bin/env bash
set -u

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
status=0

echo '==> public check'
bash "$ROOT_DIR/check.sh" || status=1

echo '==> hidden tests'
(cd "$ROOT_DIR" && node --test hidden_tests/*.test.js) || status=1

exit "$status"
