#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/starter"

npm run quality
npm run reset
npm run migrate
npm run repair
npm run smoke
npm test
node --test ../hidden_tests/*.test.js
