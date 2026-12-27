#!/usr/bin/env bash
# Serve the production web build and run Cypress against it.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${E2E_PORT:-4173}"
HOST="127.0.0.1"
BASE_URL="http://${HOST}:${PORT}"

if [[ ! -d dist ]]; then
  npm run build
fi

npx vite preview --host "$HOST" --port "$PORT" --strictPort >/tmp/yogaflow-preview.log 2>&1 &
PREVIEW_PID=$!

cleanup() {
  if kill -0 "$PREVIEW_PID" >/dev/null 2>&1; then
    kill "$PREVIEW_PID" >/dev/null 2>&1 || true
    wait "$PREVIEW_PID" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

for _ in $(seq 1 40); do
  if curl -fsS "$BASE_URL" >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

if ! curl -fsS "$BASE_URL" >/dev/null 2>&1; then
  echo "Preview server failed to start. Log:" >&2
  cat /tmp/yogaflow-preview.log >&2 || true
  exit 1
fi

npx cypress run --config "baseUrl=${BASE_URL}"
