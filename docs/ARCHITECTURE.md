# Architecture

```text
React Native / Expo
        |
        | REST
        v
     FastAPI
        |
        v
   PostgreSQL
```

## Mobile

Expo SDK 57, strict TypeScript, and Expo Router provide five tabs: Today, Planner,
Habits, Meals, and Profile. `mobile/src/app` contains thin route entries and navigation.
`src/features/<domain>` owns domain screens and future hooks/services. Shared theme and
UI components live in `src/components`. Business rules belong in services/hooks,
not React components.

`src/lib/api` reads `EXPO_PUBLIC_API_URL` and wraps fetch with HTTP error handling.
Responses are `unknown` so future domain services must validate their shape. No API request
is made by the current screens. `src/features/demo` provides typed mock data and a shared
in-memory reducer; feature hooks derive screen data and handle form validation. Task, habit,
energy, and meal updates survive tab navigation but reset on reload. The sample date is
captured when the preview starts. Existing template icon/splash assets remain until branding work.

## Backend

`backend/app/main.py` exposes the `create_app` FastAPI factory and owns application lifecycle.
`core/config.py` reads environment settings; `core/database.py` owns the async SQLAlchemy
engine, session dependency, and declarative base. Engine connections are opened on demand
and disposed at shutdown. PostgreSQL uses asyncpg.

`modules/<domain>` will contain auth, users, tasks, habits, meals, goals, checkins, and today.
Only the package boundary exists now. Add layers when a feature needs them:

```text
router -> service -> repository -> database
```

Routers validate Pydantic inputs/outputs and delegate business decisions to services.
Services own transaction boundaries; repositories own database queries. Shared infrastructure
is in `app/shared`, currently the typed `GET /api/v1/health` liveness endpoint.

Alembic owns every schema change. Future models use UUID primary keys and timezone-aware
timestamps stored in UTC. Import models into Alembic's metadata before autogenerating
migrations. No domain schema or automatic `create_all` runs at startup.

The development Compose database has a persistent volume, health check, and localhost-only
port. Credentials come from environment variables with explicit local development defaults.
FastAPI requires `DATABASE_URL`; CORS allows explicitly configured development origins.

## Future AI boundary

Future AI calls will happen through FastAPI, never directly from the mobile app.
Provider keys remain server-side environment variables. Authentication and AI are not part
of this foundation; no providers, tokens, or recommendation infrastructure are implemented.
