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

## Setup

```bash
npm install
npm run dev
```

The web app runs at `http://localhost:5173`.

### iOS

```bash
npm run build
npx cap sync ios
npx cap open ios
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and build the web app |
| `npm run typecheck` | Run `vue-tsc` |
| `npm run test:unit` | Run Vitest unit tests |
| `npm run check:i18n` | Verify English/Spanish key parity |
| `npm run preview` | Preview the production build |

## Project layout

- `src/data/yogaData.json` — pose catalog and metadata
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
