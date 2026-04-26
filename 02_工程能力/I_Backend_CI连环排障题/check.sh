#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/starter"

status=0

echo '==> npm run typecheck'
npm run typecheck || status=1

echo '==> npm run contract'
npm run contract || status=1

echo '==> npm test'
npm test || status=1

exit "$status"
