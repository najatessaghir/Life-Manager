from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.database import get_session
from app.models import User
from app.modules.auth.service import authenticate

Session = Annotated[AsyncSession, Depends(get_session)]


def settings(request: Request) -> Settings:
    return request.app.state.settings


Configuration = Annotated[Settings, Depends(settings)]


async def current_user(
    db: Session,
    config: Configuration,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())],
) -> User:
    return await authenticate(db, credentials.credentials, "access", config)
