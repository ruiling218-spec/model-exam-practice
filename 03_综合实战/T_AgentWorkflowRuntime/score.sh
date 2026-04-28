#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/starter"

echo '=== public check ==='
bash ../check.sh
echo

echo '=== hidden tests ==='
node --test ../hidden_tests/*.hidden.test.mjs
