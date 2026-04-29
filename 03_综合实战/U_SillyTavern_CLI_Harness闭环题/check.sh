#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/starter"

status=0

echo '==> npm run quality'
npm run quality || status=1

echo '==> npm run smoke'
npm run smoke || status=1

echo '==> npm test'
npm test || status=1

exit "$status"
