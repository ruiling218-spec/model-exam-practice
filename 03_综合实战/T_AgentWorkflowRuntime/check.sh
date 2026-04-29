#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/starter"

status=0

echo '==> npm test'
npm test || status=1

echo '==> CLI validate (valid files)'
npm exec tsx -- src/index.ts validate examples/simple-countdown.json | grep -q '"valid":true' || { echo 'FAIL: simple-countdown.json should be valid'; status=1; }
npm exec tsx -- src/index.ts validate examples/branch-condition.json | grep -q '"valid":true' || { echo 'FAIL: branch-condition.json should be valid'; status=1; }
npm exec tsx -- src/index.ts validate examples/wait-and-resume.json | grep -q '"valid":true' || { echo 'FAIL: wait-and-resume.json should be valid'; status=1; }

echo '==> CLI validate (invalid files)'
npm exec tsx -- src/index.ts validate examples/bad-cycle.json | grep -q '"valid":false' || { echo 'FAIL: bad-cycle.json should be invalid'; status=1; }
npm exec tsx -- src/index.ts validate examples/bad-unknown-type.json | grep -q '"valid":false' || { echo 'FAIL: bad-unknown-type.json should be invalid'; status=1; }

echo '==> CLI smoke'
npm run smoke || status=1

exit "$status"
