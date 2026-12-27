#!/usr/bin/env bash
# Fail fast when TestFlight publishing credentials are missing.
set -euo pipefail

missing=0

require_var() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    echo "Missing required value: $name" >&2
    missing=1
  fi
}

require_var APPSTORE_ISSUER_ID
require_var APPSTORE_API_KEY_ID
require_var APPSTORE_API_PRIVATE_KEY
require_var APPSTORE_CERTIFICATES_FILE_BASE64
require_var APPSTORE_CERTIFICATES_PASSWORD
require_var APPLE_TEAM_ID

if [[ "$missing" -ne 0 ]]; then
  echo "Configure the GitHub Secrets and Variables listed in docs/ios-release.md." >&2
  exit 1
fi

echo "Release credentials are present."
