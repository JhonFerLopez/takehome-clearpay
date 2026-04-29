#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="$(basename "$ROOT")"
OUT="${1:-$ROOT/$NAME.zip}"

cd "$ROOT"
rm -f "$OUT"

zip -r "$OUT" . \
  -x '*/node_modules/*' 'node_modules/*' \
  -x '*/.git/*' '.git/*' \
  -x '*/.turbo/*' '.turbo/*' \
  -x '*/dist/*' 'dist/*' \
  -x '*/build/*' 'build/*' \
  -x '*/.react-router/*' '.react-router/*' \
  -x '*/.next/*' '.next/*' \
  -x '*/coverage/*' 'coverage/*' \
  -x '*.tsbuildinfo' \
  -x '.env' '*/.env' \
  -x '.env.local' '*/.env.local' \
  -x '.env.*.local' '*/.env.*.local' \
  -x '*.log' \
  -x '.DS_Store' '*/.DS_Store' \
  -x '*/playwright-report/*' 'playwright-report/*' \
  -x '*/test-results/*' 'test-results/*' \
  -x '*/.playwright/*' '.playwright/*' \
  -x '.idea/*' '*/.idea/*' \
  -x '.vscode/*' '*/.vscode/*' \
  -x '.claude/*' '*/.claude/*' \
  -x "$NAME.zip" '*.zip'

SIZE="$(du -h "$OUT" | cut -f1)"
echo "Created $OUT ($SIZE)"
