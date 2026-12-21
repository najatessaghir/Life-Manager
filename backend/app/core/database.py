from collections.abc import AsyncIterator

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import Settings


class Base(DeclarativeBase):
    """Shared metadata; import domain models in Alembic before autogeneration."""


class Database:
    def __init__(self, settings: Settings) -> None:
        self.engine = create_async_engine(
            str(settings.database_url),
            pool_pre_ping=True,
            connect_args={"server_settings": {"timezone": "UTC"}},
        )
        self.sessions = async_sessionmaker(self.engine, expire_on_commit=False)


async def get_session(request: Request) -> AsyncIterator[AsyncSession]:
    """Provide a session; services own transaction/commit boundaries."""
    database: Database = request.app.state.database
    async with database.sessions() as session:
        yield session
