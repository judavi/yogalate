#!/usr/bin/env bash
# Create a signed Release archive and export an App Store IPA.
# Required env:
#   APPLE_TEAM_ID
#   PROVISIONING_PROFILE_NAME
# Optional env:
#   MARKETING_VERSION, BUILD_NUMBER
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "iOS archives require macOS with Xcode." >&2
  exit 1
fi

: "${APPLE_TEAM_ID:?APPLE_TEAM_ID is required}"
: "${PROVISIONING_PROFILE_NAME:?PROVISIONING_PROFILE_NAME is required}"

WORKSPACE="ios/App/App.xcworkspace"
SCHEME="App"
ARCHIVE_PATH="${IOS_ARCHIVE_PATH:-$ROOT/ios/App/build/App.xcarchive}"
EXPORT_DIR="${IOS_EXPORT_DIR:-$ROOT/ios/App/output}"
EXPORT_PLIST="${IOS_EXPORT_PLIST:-$ROOT/ios/App/build/ExportOptions.plist}"
DERIVED_DATA="${IOS_DERIVED_DATA:-$ROOT/ios/App/build/DerivedData}"

mkdir -p "$(dirname "$ARCHIVE_PATH")" "$EXPORT_DIR" "$(dirname "$EXPORT_PLIST")"

VERSION_ARGS=()
if [[ -n "${MARKETING_VERSION:-}" ]]; then
  VERSION_ARGS+=(MARKETING_VERSION="$MARKETING_VERSION")
fi
if [[ -n "${BUILD_NUMBER:-}" ]]; then
  VERSION_ARGS+=(CURRENT_PROJECT_VERSION="$BUILD_NUMBER")
fi

xcodebuild \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Release \
  -destination "generic/platform=iOS" \
  -archivePath "$ARCHIVE_PATH" \
  -derivedDataPath "$DERIVED_DATA" \
  DEVELOPMENT_TEAM="$APPLE_TEAM_ID" \
  CODE_SIGN_STYLE=Manual \
  CODE_SIGN_IDENTITY="Apple Distribution" \
  PROVISIONING_PROFILE_SPECIFIER="$PROVISIONING_PROFILE_NAME" \
  "${VERSION_ARGS[@]}" \
  archive

cat > "$EXPORT_PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key>
	<string>app-store-connect</string>
	<key>destination</key>
	<string>export</string>
	<key>signingStyle</key>
	<string>manual</string>
	<key>teamID</key>
	<string>${APPLE_TEAM_ID}</string>
	<key>signingCertificate</key>
	<string>Apple Distribution</string>
	<key>provisioningProfiles</key>
	<dict>
		<key>com.yogaflow.app</key>
		<string>${PROVISIONING_PROFILE_NAME}</string>
	</dict>
	<key>uploadSymbols</key>
	<true/>
	<key>stripSwiftSymbols</key>
	<true/>
</dict>
</plist>
EOF

xcodebuild \
  -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist "$EXPORT_PLIST"

IPA_PATH="$(find "$EXPORT_DIR" -name '*.ipa' | head -n 1)"
if [[ -z "$IPA_PATH" ]]; then
  echo "Export succeeded but no IPA was produced in $EXPORT_DIR" >&2
  exit 1
fi

echo "IPA_PATH=$IPA_PATH"
