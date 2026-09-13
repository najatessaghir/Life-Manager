# Life Assistant

Mobile MVP preview and API foundation. The five tabs use shared local mock data;
authentication, AI, and backend persistence are not implemented.

## Prerequisites

- Windows PowerShell, Python 3.14+, and uv (`python -m pip install uv`).
- Node.js 22.13+ and npm (Node 24 LTS works).
- Docker Desktop running with Linux containers.
- Expo Go compatible with SDK 57, or an Android emulator/development build.

Run the following from the repository root. The example credentials are disposable
local development defaults, never production credentials. Real `.env` files are ignored.

## Install and configure

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item mobile/.env.example mobile/.env
Set-Location backend
python -m uv sync --locked
Set-Location ../mobile
npm ci
Set-Location ..
```

The root `.env` configures Compose; `backend/.env` configures FastAPI and Alembic.
If you change the database user, password, name, or port, update `DATABASE_URL`
accordingly (URL-encode special characters in credentials).
PostgreSQL initializes credentials only when its volume is first created.

## Start PostgreSQL

```powershell
docker compose up -d --wait postgres
docker compose ps
```

The database binds only to localhost and persists in the `postgres_data` volume.
Use `docker compose stop` to stop it while retaining data.

## Start FastAPI

In a new PowerShell terminal, from the repository root:

```powershell
Set-Location backend
python -m uv run alembic upgrade head
python -m uv run uvicorn app.main:create_app --factory --reload --host 0.0.0.0 --port 8000
```

There are no domain tables or migrations yet. Alembic is ready for future schema changes.
The API is at http://localhost:8000, with interactive docs at http://localhost:8000/docs.

```powershell
Invoke-RestMethod http://localhost:8000/api/v1/health
```

Expected JSON: `{"status":"ok"}`. This is a liveness check, not a database readiness check.

## Start Expo

In another PowerShell terminal, from the repository root:

```powershell
Set-Location mobile
npm start
```

Press `w` for web or `a` for an Android emulator, or scan the QR code on a phone.
Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to:

- Web on this PC: `http://localhost:8000/api/v1`
- Android emulator: `http://10.0.2.2:8000/api/v1`
- Physical phone: `http://YOUR_PC_LAN_IP:8000/api/v1` (same Wi-Fi; allow port 8000 on your private Windows firewall network).

Restart Expo after environment changes. Public Expo variables are bundled into the app;
never put secrets in them. API requests require this setting; the mock screens do not
make requests. The client accepts fetch options and returns `unknown` for domain validation.
For JSON requests, pass a serialized body and `Content-Type: application/json`.

Development web CORS permits localhost/127.0.0.1 on port 8081. For another web origin,
edit the JSON array `CORS_ORIGINS` in `backend/.env`. Native apps do not use browser CORS.

## Tests and lint

From the repository root:

```powershell
Set-Location backend
python -m uv run pytest
python -m uv run ruff check .
python -m uv run ruff format --check .
Set-Location ../mobile
npm run typecheck
npm run lint
```

Backend tests run without PostgreSQL. For future database model changes, import models
in `backend/alembic/env.py`, then run `python -m uv run alembic revision --autogenerate -m "description"`
from `backend`, review the migration, and run `python -m uv run alembic upgrade head`.
Never use automatic table creation as a substitute for migrations.

See [architecture](docs/ARCHITECTURE.md) for code boundaries.
