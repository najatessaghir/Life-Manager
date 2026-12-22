from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.core.config import Settings
from app.core.security import (
    DUMMY_HASH,
    TokenKind,
    hash_password,
    issue_token,
    token_subject,
    verify_password,
)
from app.models import User
from app.modules.auth.schemas import LoginRequest, RegisterRequest, TokenResponse
from app.modules.users import repository


async def register(db: AsyncSession, data: RegisterRequest) -> User:
    hashed = await run_in_threadpool(hash_password, data.password.get_secret_value())
    user = await repository.create(db, data.email, data.name, hashed)
    if user is None:
        await db.rollback()
        raise HTTPException(409, "Email already registered")
    await db.commit()
    return user


async def login(db: AsyncSession, data: LoginRequest, settings: Settings) -> TokenResponse:
    user = await repository.by_email(db, data.email)
    stored = user.password_hash if user else None
    valid = await run_in_threadpool(
        verify_password, data.password.get_secret_value(), stored or DUMMY_HASH
    )
    if not valid or not stored or user is None:
        raise HTTPException(
            401, "Invalid email or password", headers={"WWW-Authenticate": "Bearer"}
        )
    return TokenResponse(
        access_token=issue_token(user.id, "access", settings),
        refresh_token=issue_token(user.id, "refresh", settings),
    )


async def authenticate(db: AsyncSession, token: str, kind: TokenKind, settings: Settings) -> User:
    error = HTTPException(401, "Invalid or expired token", headers={"WWW-Authenticate": "Bearer"})
    try:
        subject = token_subject(token, kind, settings)
    except ValueError:
        raise error from None
    user = await repository.by_id(db, subject)
    if user is None:
        raise error
    return user


async def refresh(db: AsyncSession, token: str, settings: Settings) -> TokenResponse:
    user = await authenticate(db, token, "refresh", settings)
    # Keep the original refresh deadline. Only the access token is renewed.
    return TokenResponse(access_token=issue_token(user.id, "access", settings), refresh_token=token)
