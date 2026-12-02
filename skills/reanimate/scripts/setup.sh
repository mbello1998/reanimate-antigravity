#!/usr/bin/env bash
# Cross-platform wrapper delegating to setup.mjs (Node 18+ or Bun).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if command -v node >/dev/null 2>&1; then
  exec node "$HERE/setup.mjs"
elif command -v bun >/dev/null 2>&1; then
  exec bun "$HERE/setup.mjs"
else
  echo "node (18+) or bun is required" >&2
  exit 1
fi
