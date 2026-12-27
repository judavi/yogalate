# AGENTS.md

Instructions for coding agents working in this repository.

## Project

Yogalate (`yogalate`) is a mobile-first yoga pose study app. Learners browse a pose library, listen to guided practice, and quiz themselves on Sanskrit names in English or Spanish.

- Display name: **Yogalate**
- npm package: `yogalate`
- iOS bundle ID: `com.yogaflow.app`
- Capacitor app name / scheme: `Yogalate`
- License: GPL-3.0

## Tech stack

- **UI:** Vue 3 + Ionic Vue 8 + Vue Router
- **Language:** TypeScript (strict)
- **i18n:** vue-i18n (English and Spanish)
- **Bundler:** Vite 5 with `@vitejs/plugin-legacy`
- **Native shell:** Capacitor 7 (iOS)
- **iOS project:** `ios/App/App.xcworkspace`, CocoaPods, deployment target iOS 14.0
- **Unit tests:** Vitest + Vue Test Utils + jsdom
- **E2E tests:** Cypress
- **Lint:** ESLint 8 with `eslint-plugin-vue` and `@vue/eslint-config-typescript`

There is no backend. Pose metadata lives in `src/data/yogaData.json`. Localized names, cues, and narrator scripts live in `src/locales/poses/`. Images live in `public/poses/` as `<pose-id>.webp`. Optional narrator clips and music live under `public/audio/`.

## Repository layout

```
src/
  App.vue                 # ion-app shell
  main.ts                 # Ionic Vue + i18n bootstrap
  router/index.ts         # tabbed routes, including /poses/:id
  views/                  # Home, Library, Practice, Progress, Study, Score, Detail, Narrator
  components/             # PoseCard, LanguageSelector
  data/yogaData.json      # pose catalog metadata and slug ids
  locales/                # UI strings and lazy pose content
  audio/                  # narrator state and audio engine
  theme/variables.css
public/                   # static web assets copied into the Vite build
ios/App/                  # Capacitor iOS Xcode workspace, Podfile, native sources
scripts/                  # version sync, iOS prepare/build/archive, e2e CI helper, i18n check
tests/unit/               # Vitest specs
tests/e2e/                # Cypress specs
.github/workflows/        # CI and TestFlight release
docs/ios-release.md       # Apple credentials and publishing steps
docs/screenshots/         # README screenshots
```

Generated and gitignored iOS files include `ios/App/App/public`, `ios/App/App/capacitor.config.json`, `ios/App/App/config.xml`, and `ios/App/Pods`. Recreate them with Capacitor sync; do not commit them.

## Local development

Use Node.js 22 (see `.nvmrc`) and npm 10+.

```bash
npm ci
npm run dev          # Vite dev server, default http://localhost:5173
npm run build        # vue-tsc + production web build into dist/
npm run preview      # serve dist/
```

### iOS (macOS + Xcode + CocoaPods)

```bash
npm ci
npm run ios:prepare  # web build, cap sync ios, pod install
npm run ios:open     # open Xcode
# or:
npm run ios:build    # unsigned Debug build for the iOS Simulator
```

After changing web code that should ship in the native app, rebuild and sync before opening Xcode:

```bash
npm run ios:sync
```

`npx cap sync ios` copies `dist/` into the native project and updates Capacitor config. Run it after `npm run build`.

## Tests and lint

```bash
npm run lint
npm run lint:fix
npm run typecheck
npm run check:i18n
npm run test:unit
npm run test:unit:watch
npm run test:e2e          # expects the app at cypress baseUrl (default Vite :5173)
npm run test:e2e:ci       # builds if needed, serves dist/, runs Cypress
```

Unit tests must stay aligned with the real screens and pose catalog. The old Ionic starter specs (`HomePage.vue`, "Ready to create an app?") are gone.

## Versioning

- Web/package version: `package.json` `version` (currently `1.0.0`)
- iOS marketing version: `MARKETING_VERSION` in `ios/App/App.xcodeproj/project.pbxproj`
- iOS build number: `CURRENT_PROJECT_VERSION`

Keep them aligned with:

```bash
npm run version:sync
node scripts/sync-ios-version.mjs --version 1.0.1 --build 42
```

Release CI sets `CURRENT_PROJECT_VERSION` to `GITHUB_RUN_NUMBER` so every TestFlight upload is unique. Tag releases as `vMAJOR.MINOR.PATCH`.

## CI and release

- **CI** (`.github/workflows/ci.yml`): pull requests, pushes to `start`/`main`, and manual runs. Ubuntu jobs lint, unit test, build the web app, and run Cypress. A `macos-26` job prepares Capacitor and builds the iOS Simulator app with signing disabled.
- **Release** (`.github/workflows/release.yml`): tags `v*` or `workflow_dispatch`. Builds a signed archive/IPA on `macos-26` and uploads to TestFlight / App Store Connect.

Publishing requires the GitHub Variables and Secrets listed in `docs/ios-release.md`:

Variables: `APPSTORE_ISSUER_ID`, `APPSTORE_API_KEY_ID`, `APPLE_TEAM_ID`

Secrets: `APPSTORE_API_PRIVATE_KEY`, `APPSTORE_CERTIFICATES_FILE_BASE64`, `APPSTORE_CERTIFICATES_PASSWORD`

Do not commit certificates, provisioning profiles, or App Store Connect `.p8` keys.

## Coding conventions

- Use Vue 3 `<script setup lang="ts">` and the Composition API.
- Prefer Ionic components (`ion-page`, `ion-content`, `ion-button`, and so on) for screens.
- Keep route screens in `src/views/` and reusable UI in `src/components/`.
- Use the `@/` alias for `src/` imports.
- Load pose metadata from `src/data/yogaData.json` and localized pose copy from `src/locales/poses/`; image paths are `/poses/<image_name>`.
- Route pose screens by slug (`/poses/:id`), not array index.
- Call native APIs through Capacitor plugins (`@capacitor/browser`, haptics, preferences, status bar, and others already in `package.json`).
- Match existing mobile UX: touch-friendly targets, Ionic CSS variables, and the teal accent used on welcome/study screens (`#2B8A8A`).
- Follow `.cursorrules` for Ionic/Vue/Capacitor style.
- Do not edit generated Capacitor iOS web assets by hand.
- Keep `ios/App/Podfile.lock` committed. After native plugin changes, run `npx cap sync ios` on macOS and commit Podfile/lock updates.
- Preserve the bundle ID `com.yogaflow.app` unless the change is an intentional app identity update.

## Agent workflow notes

- Install with `npm ci`, not `npm install`, unless you intentionally change dependencies.
- Run `npm run lint`, `npm run check:i18n`, `npm run typecheck`, `npm run test:unit`, and `npm run build` before considering a change complete.
- iOS compile/archive steps require macOS. On Linux, verify the web pipeline and scripts; leave native compilation to the macOS CI jobs.
- If you change user-visible web UI, verify the affected screens in the browser.
- Target pull requests at `start` unless a task says otherwise.
