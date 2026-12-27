# iOS release and TestFlight publishing

YogaFlow (`com.yogaflow.app`) is a Capacitor iOS app. GitHub Actions can archive a signed IPA and upload it to TestFlight / App Store Connect after the secrets and variables below are configured.

The unsigned pull-request CI build does **not** need Apple credentials.

## One-time Apple setup

1. Enroll in the Apple Developer Program and create the App ID `com.yogaflow.app`.
2. In [App Store Connect](https://appstoreconnect.apple.com/), create the iOS app with that bundle ID.
3. Fill in TestFlight **Test Information** (beta app description, feedback email, and primary locale). Uploads can fail processing if this is empty.
4. Create an **Apple Distribution** certificate and export it as a password-protected `.p12`.
5. Create an **App Store** provisioning profile for `com.yogaflow.app` that includes that certificate. The release workflow can also download the active App Store profile automatically with the API key.
6. Create an App Store Connect API key with the **App Manager** role:
   - App Store Connect → Users and Access → Integrations → App Store Connect API
   - Download `AuthKey_<KEY_ID>.p8` immediately. Apple shows it only once.

## GitHub Variables

Set these under **Settings → Secrets and variables → Actions → Variables**:

| Name | Purpose |
| --- | --- |
| `APPSTORE_ISSUER_ID` | App Store Connect issuer ID (UUID on the API keys page) |
| `APPSTORE_API_KEY_ID` | API key ID, also shown in `AuthKey_<KEY_ID>.p8` |
| `APPLE_TEAM_ID` | 10-character Apple Developer Team ID |

## GitHub Secrets

Set these under **Settings → Secrets and variables → Actions → Secrets**:

| Name | Purpose |
| --- | --- |
| `APPSTORE_API_PRIVATE_KEY` | Full contents of `AuthKey_<KEY_ID>.p8`, including the BEGIN/END lines |
| `APPSTORE_CERTIFICATES_FILE_BASE64` | Base64 of the Apple Distribution `.p12` |
| `APPSTORE_CERTIFICATES_PASSWORD` | Password used when exporting the `.p12` |

Encode the certificate on macOS:

```bash
base64 -i Certificates.p12 | pbcopy
```

On Linux:

```bash
base64 -w 0 Certificates.p12
```

Do not commit `.p8`, `.p12`, `.cer`, or `.mobileprovision` files.

## How publishing runs

Workflow: [`.github/workflows/release.yml`](../.github/workflows/release.yml)

Triggers:

- Push a tag matching `v*` (for example `v1.0.1`)
- Manual **Run workflow** (`workflow_dispatch`)

The job:

1. Sets `MARKETING_VERSION` from the tag, the optional workflow input, or `package.json`
2. Sets `CURRENT_PROJECT_VERSION` to `GITHUB_RUN_NUMBER` so each upload is unique
3. Builds the web app, syncs Capacitor, and installs CocoaPods
4. Imports the distribution certificate and downloads the App Store profile
5. Archives with `xcodebuild`, exports an IPA, and stores it as a workflow artifact
6. Uploads the IPA to TestFlight / App Store Connect unless a manual run unchecks upload

After Apple finishes processing, add the build to testers in TestFlight. Submit for App Store review from App Store Connect when the build is ready.

## Local signed archive (macOS)

```bash
npm ci
export APPLE_TEAM_ID=XXXXXXXXXX
export PROVISIONING_PROFILE_NAME="Your App Store Profile Name"
export MARKETING_VERSION=1.0.0
export BUILD_NUMBER=1
bash scripts/ios-prepare.sh
bash scripts/ios-archive.sh
```

The IPA is written under `ios/App/output/`.
