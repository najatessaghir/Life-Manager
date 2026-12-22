import os
import secrets
from collections.abc import AsyncIterator
from time import time

import jwt
import pytest
from httpx import ASGITransport, AsyncClient
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.database import get_session
from app.core.security import verify_password
from app.main import create_app
from app.models import User

REGISTER = "/auth/register"
LOGIN = "/auth/login"
REFRESH = "/auth/refresh"
ME = "/users/me"
credentials = {"email": "alex@example.org", "password": "correct horse test phrase"}
profile = {**credentials, "name": "Alex"}
public = {
    "id",
    "email",
    "name",
    "wake_time",
    "sleep_time",
    "food_preferences",
    "interests",
    "created_at",
    "updated_at",
}


@pytest.fixture
def config() -> Settings:
    return Settings(
        _env_file=None,
        database_url=os.environ["TEST_DATABASE_URL"],
        jwt_secret=secrets.token_urlsafe(48),
        access_token_expire_minutes=5,
        refresh_token_expire_days=2,
    )


@pytest.fixture
async def api(session: AsyncSession, config: Settings) -> AsyncIterator[AsyncClient]:
    app = create_app(config)
    app.dependency_overrides[get_session] = lambda: session
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test/api/v1/"
    ) as client:
        yield client


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def tokens(api: AsyncClient) -> dict[str, str]:
    assert (await api.post(REGISTER, json=profile)).status_code == 201
    result = await api.post(LOGIN, json={**credentials, "email": "Alex@Example.org"})
    assert result.status_code == 200
    assert result.headers["cache-control"] == "no-store"
    return result.json()


async def test_register(api: AsyncClient, session: AsyncSession):
    result = await api.post(REGISTER, json={**profile, "email": "  Alex@EXAMPLE.org  "})
    assert result.status_code == 201
    assert set(result.json()) == public
    assert result.json()["email"] == credentials["email"]
    user = await session.scalar(select(User))
    assert user.password_hash.startswith("$argon2id$")
    assert verify_password(credentials["password"], user.password_hash)
    assert user.password_hash not in result.text
    assert (await api.post(REGISTER, json=profile)).status_code == 409


@pytest.mark.parametrize(
    "changes", [{"email": "bad"}, {"password": "short"}, {"name": "  "}, {"password": " " * 15}]
)
async def test_reject_bad_input(api: AsyncClient, changes: dict):
    data = {**profile, **changes}
    response = await api.post(REGISTER, json=data)
    assert response.status_code == 422
    assert data["password"] not in response.text


async def test_bad_credentials(api: AsyncClient, session: AsyncSession):
    session.add(User(email="legacy@example.org"))
    await session.commit()
    await api.post(REGISTER, json=profile)
    for email in (profile["email"], "missing@example.org", "legacy@example.org"):
        response = await api.post(LOGIN, json={"email": email, "password": "wrong"})
        assert response.status_code == 401
        assert response.json() == {"detail": "Invalid email or password"}


async def test_login_profile_refresh(api: AsyncClient, tokens: dict, config: Settings):
    assert set(tokens) == {"access_token", "refresh_token", "token_type"}
    assert tokens["token_type"] == "bearer"
    response = await api.get(ME, headers=bearer(tokens["access_token"]))
    assert response.status_code == 200
    assert set(response.json()) == public
    assert response.json()["name"] == "Alex"
    for kind, ttl in [("access", 300), ("refresh", 172800)]:
        claims = jwt.decode(
            tokens[kind + "_token"], config.jwt_secret.get_secret_value(), algorithms=["HS256"]
        )
        assert claims["sub"] == response.json()["id"]
        assert claims["type"] == kind
        assert claims["exp"] - claims["iat"] == ttl
    refreshed = await api.post(REFRESH, json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200
    new = refreshed.json()
    assert new["access_token"] != tokens["access_token"]
    assert new["refresh_token"] == tokens["refresh_token"]
    assert (await api.get(ME, headers=bearer(new["access_token"]))).json() == response.json()


async def test_wrong_kind_and_deleted_user(api: AsyncClient, tokens: dict, session: AsyncSession):
    access = tokens["access_token"]
    refresh = tokens["refresh_token"]
    assert (await api.get(ME, headers=bearer(refresh))).status_code == 401
    assert (await api.post(REFRESH, json={"refresh_token": access})).status_code == 401
    await session.delete(await session.scalar(select(User)))
    await session.commit()
    assert (await api.get(ME, headers=bearer(access))).status_code == 401
    assert (await api.post(REFRESH, json={"refresh_token": refresh})).status_code == 401


async def test_missing_or_malformed(api: AsyncClient):
    for header in ({}, {"Authorization": "Basic garbage"}, bearer("bad")):
        result = await api.get(ME, headers=header)
        assert result.status_code == 401
        assert result.headers["www-authenticate"] == "Bearer"
    assert (await api.post(REFRESH, json={"refresh_token": "bad"})).status_code == 401


async def test_invalid_claims(api: AsyncClient, config: Settings, session: AsyncSession):
    user = User(email="test@example.org")
    session.add(user)
    await session.commit()
    key = config.jwt_secret.get_secret_value()
    now = int(time())
    for kind in ("access", "refresh"):
        valid = {"sub": str(user.id), "type": kind, "iat": now - 60, "exp": now + 60}
        for change, secret in [
            ({"exp": now - 1}, key),
            ({"iat": now + 300}, key),
            ({"sub": "bad"}, key),
            ({"exp": None}, key),
            ({}, secrets.token_urlsafe(48)),
        ]:
            token = jwt.encode({**valid, **change}, secret, algorithm="HS256")
            result = (
                await api.get(ME, headers=bearer(token))
                if kind == "access"
                else await api.post(REFRESH, json={"refresh_token": token})
            )
            assert result.status_code == 401
            assert token not in result.text


def test_reject_placeholder_secret():
    with pytest.raises(ValidationError, match="JWT_SECRET"):
        Settings(
            _env_file=None,
            database_url="postgresql+asyncpg://localhost/test",
            jwt_secret="replace-with-a-secure-random-secret",
        )
