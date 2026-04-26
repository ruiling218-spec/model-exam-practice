#!/usr/bin/env bash
set -euo pipefail

missing=()
command -v go >/dev/null 2>&1 || missing+=("go")
command -v rustc >/dev/null 2>&1 || missing+=("rust")

if [ "${#missing[@]}" -eq 0 ]; then
  echo "All required toolchains are already installed."
  exit 0
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew is required to install: ${missing[*]}" >&2
  exit 1
fi

for tool in "${missing[@]}"; do
  case "$tool" in
    go)
      brew install go
      ;;
    rust)
      brew install rust
      ;;
  esac
done
