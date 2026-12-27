#!/usr/bin/env bash
# Build the web app and sync Capacitor iOS native assets + CocoaPods.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -d node_modules ]]; then
  echo "node_modules is missing. Run npm ci first." >&2
  exit 1
fi

npm run build
npx cap sync ios

if command -v pod >/dev/null 2>&1; then
  (
    cd ios/App
    pod install
  )
else
  echo "CocoaPods (pod) is required to prepare the iOS project." >&2
  exit 1
fi
