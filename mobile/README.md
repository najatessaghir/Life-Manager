# Life Manager Mobile

React Native / Expo frontend for the Life Manager application.

## Features

The current mobile MVP includes:

- Today dashboard
- Planner and tasks
- Habit tracking
- Meal planning
- Profile and preferences
- Daily energy check-in

The interface currently uses local mock data while backend persistence is being implemented.

## Project structure

- `src/app` — Expo Router routes and navigation
- `src/features` — feature-specific screens and logic
- `src/components` — reusable UI components
- `src/lib/api` — API configuration and client
- `assets` — images, icons and static resources
- `tests` — mobile tests

## Run the mobile app

From the `mobile` directory:

```powershell
npm install
npm start
```

Then:

- press `w` to open the web version
- press `a` to open Android
- or scan the Expo QR code with Expo Go

## Environment

Create a `.env` file from `.env.example`:

```powershell
Copy-Item .env.example .env
```

Example:

```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Do not store secrets in variables prefixed with `EXPO_PUBLIC_`.

## Validation

Run:

```powershell
npm test
npm run typecheck
npm run lint
```

## Design system

The mobile application uses a shared pastel premium design system with reusable:

- colors
- gradients
- spacing
- typography
- border radii
- shadows
- progress indicators
- buttons and cards

See [`../docs/DESIGN_SYSTEM.md`](../docs/DESIGN_SYSTEM.md).