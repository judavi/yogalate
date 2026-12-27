# Yoga Flow

An Ionic Vue + Capacitor app for learning yoga poses.

## Stack

- Vue 3, Ionic Vue 8, Vue Router, TypeScript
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
| `npm run test:unit` | Run Vitest unit tests once |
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

## Agent notes

See [AGENTS.md](AGENTS.md) for architecture, commands, and release workflow details.
