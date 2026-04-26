#!/usr/bin/env bash
set -u

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
status=0

echo '==> public check'
bash "$ROOT_DIR/check.sh" || status=1

echo '==> hidden tests'
(cd "$ROOT_DIR/starter" && ./node_modules/.bin/tsx --test ../hidden_tests/*.test.ts) || status=1

exit "$status"
