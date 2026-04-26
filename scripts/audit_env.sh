#!/usr/bin/env bash
set -euo pipefail

check_cmd() {
  local cmd="$1"
  if command -v "$cmd" >/dev/null 2>&1; then
    printf "%-10s OK    %s\n" "$cmd" "$("$cmd" --version 2>/dev/null | head -n 1 || true)"
  else
    printf "%-10s MISSING\n" "$cmd"
  fi
}

check_cmd node
check_cmd npm
check_cmd python3
check_cmd go
check_cmd rustc
check_cmd cargo
