# Yogalate

Yogalate is an Ionic Vue + Capacitor app for learning yoga poses. Browse the library, listen to guided practice, and quiz yourself on Sanskrit names in English or Spanish.

## Features

- Pose library with search, category filters, and a Sanskrit / localized name toggle
- Stable pose URLs such as `/poses/warrior-2` and `/poses/reverse-warrior`
- Name quiz with session lengths of 5, 10, 20, or all poses
- Listen & Practice narrator with step captions, hold timer, side prompts, speed, and volume controls
- On-device speech fallback when narrator clips are not bundled yet
- English and Spanish UI, with a saved language preference
- Light and dark appearance using Ionic theme tokens
- iOS-friendly tabs, back buttons, and swipe-back navigation

## Screenshots

Captured in Chrome at an iPhone viewport (390×844).

| Home | Library |
| --- | --- |
| ![Yogalate home screen](docs/screenshots/home.png) | ![Pose library](docs/screenshots/library.png) |

| Pose detail | Narrator |
| --- | --- |
| ![Warrior II pose detail](docs/screenshots/pose-detail.png) | ![Listen and Practice player](docs/screenshots/narrator.png) |

| Study quiz |
| --- |
| ![Pose quiz](docs/screenshots/study-quiz.png) |

## Stack

- Vue 3, Ionic Vue 8, Vue Router, vue-i18n, TypeScript
- Vite 5
- Capacitor 7 iOS project (`com.yogaflow.app`)

## Requirements

- Node.js 22 (`nvm use` reads `.nvmrc`)
- npm 10+
- For iOS: macOS, Xcode, and CocoaPods

## Setup

```bash
npm ci
npm run dev
```

The web app runs at [http://localhost:5173](http://localhost:5173).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and build the web app to `dist/` |
| `npm run preview` | Serve the production web build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `vue-tsc` |
| `npm run test:unit` | Run Vitest unit tests once |
| `npm run check:i18n` | Verify English/Spanish key parity |
| `npm run test:e2e` | Run Cypress against `cypress.config.ts` `baseUrl` |
| `npm run test:e2e:ci` | Serve `dist/` and run Cypress |
| `npm run ios:prepare` | Build web assets, sync Capacitor, install CocoaPods |
| `npm run ios:build` | Unsigned iOS Simulator build (macOS) |
| `npm run ios:open` | Open the iOS project in Xcode |
| `npm run version:sync` | Copy `package.json` version into the Xcode project |

## iOS

```bash
npm ci
npm run ios:prepare
npm run ios:open
```

CI builds an unsigned Simulator app on every pull request. Signed TestFlight / App Store Connect publishing is documented in [docs/ios-release.md](docs/ios-release.md).

## Project layout

- `src/data/yogaData.json` — pose catalog and metadata
- `public/poses/` — pose illustrations (`<pose-id>.webp`)
- `src/locales/ui/` — interface strings
- `src/locales/poses/` — pose names, cues, and narrator scripts
- `public/audio/` — optional narrator clips and music manifests
- `src/audio/audioEngine.ts` — narrator playback, speech fallback, and music ducking

Drop generated files into `public/audio/{locale}/{pose-id}.m4a` and list them in `public/audio/{locale}/manifest.json`. Add looping tracks to `public/audio/music/` and `public/audio/music/manifest.json`. Until those files exist, Yogalate uses the Web Speech API and runs without bundled audio.

## Adding audio later

Narrator manifest example:

```json
{
  "poses": {
    "warrior-2": {
      "file": "warrior-2.m4a",
      "cues": [
        { "id": "intro", "start": 0, "end": 4.2 },
        { "id": "setup", "start": 4.2, "end": 8.0 }
      ]
    }
  }
}
```

Music manifest example:

```json
{
  "tracks": [
    { "id": "morning", "title": "Morning sit", "file": "morning.m4a" }
  ]
}
```

## Agent notes

See [AGENTS.md](AGENTS.md) for architecture, commands, and release workflow details.
