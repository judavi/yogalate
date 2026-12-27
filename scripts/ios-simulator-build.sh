#!/usr/bin/env bash
# Unsigned iOS Simulator build used by CI and local macOS verification.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

WORKSPACE="ios/App/App.xcworkspace"
SCHEME="App"
CONFIGURATION="${IOS_CONFIGURATION:-Debug}"
DERIVED_DATA="${IOS_DERIVED_DATA:-$ROOT/ios/App/build/DerivedData}"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "iOS simulator builds require macOS with Xcode." >&2
  exit 1
fi

if [[ ! -d "$WORKSPACE" ]]; then
  echo "Missing $WORKSPACE. Run scripts/ios-prepare.sh first." >&2
  exit 1
fi

DESTINATION="${IOS_DESTINATION:-generic/platform=iOS Simulator}"

xcodebuild \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration "$CONFIGURATION" \
  -destination "$DESTINATION" \
  -derivedDataPath "$DERIVED_DATA" \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  build
