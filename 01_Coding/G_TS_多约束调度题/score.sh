#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/starter"
npm test
npm run test:hidden
