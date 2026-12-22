import secrets
from datetime import UTC, datetime, timedelta
from typing import Literal
from uuid import UUID, uuid4

import jwt
from pwdlib import PasswordHash
from pwdlib.exceptions import PwdlibError

from app.core.config import Settings

_passwords = PasswordHash.recommended()
TokenKind = Literal["access", "refresh"]


def hash_password(password: str) -> str:
    return _passwords.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _passwords.verify(password, password_hash)
    except PwdlibError:
        return False


# Unknown users still incur one Argon2 verification.
DUMMY_HASH = hash_password(secrets.token_urlsafe(32))


def issue_token(user_id: UUID, kind: TokenKind, settings: Settings) -> str:
    now = datetime.now(UTC)
    lifetime = (
        timedelta(minutes=settings.access_token_expire_minutes)
        if kind == "access"
        else timedelta(days=settings.refresh_token_expire_days)
    )
    return jwt.encode(
        {"sub": str(user_id), "type": kind, "iat": now, "exp": now + lifetime, "jti": str(uuid4())},
        settings.jwt_secret.get_secret_value(),
        algorithm=settings.jwt_algorithm,
    )


def token_subject(token: str, expected: TokenKind, settings: Settings) -> UUID:
    try:
        claims = jwt.decode(
            token,
            settings.jwt_secret.get_secret_value(),
            algorithms=[settings.jwt_algorithm],
            options={"require": ["sub", "type", "iat", "exp"]},
        )
        if claims["type"] != expected or any(type(claims[k]) is not int for k in ("iat", "exp")):
            raise ValueError
        return UUID(claims["sub"])
    except (jwt.InvalidTokenError, ValueError, TypeError, OverflowError, AttributeError) as exc:
        raise ValueError("Invalid token") from exc
