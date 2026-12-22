import os
from collections.abc import AsyncIterator
from uuid import uuid4

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from app.core.database import Base


def migrate(connection: Connection, roundtrip: bool) -> None:
    config = Config("alembic.ini")
    config.attributes["connection"] = connection
    command.upgrade(config, "head")
    if roundtrip:
        command.downgrade(config, "base")
        command.upgrade(config, "head")
        inspector = inspect(connection)
        for table in Base.metadata.tables.values():
            indexes = {item["name"] for item in inspector.get_indexes(table.name)}
            assert {idx.name for idx in table.indexes} <= indexes


@pytest.fixture
async def session(request: pytest.FixtureRequest) -> AsyncIterator[AsyncSession]:
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        pytest.skip("Set TEST_DATABASE_URL to run PostgreSQL integration tests")
    schema = f"lm_test_{uuid4().hex}"
    engine = create_async_engine(
        url, connect_args={"server_settings": {"search_path": schema, "timezone": "UTC"}}
    )
    try:
        async with engine.connect() as conn:
            # All DDL and data are rolled back when the connection closes.
            await conn.execute(text(f"CREATE SCHEMA {schema}"))
            assert await conn.scalar(text("select current_schema()")) == schema
            await conn.run_sync(migrate, getattr(request, "param", False))
            async with AsyncSession(
                conn, expire_on_commit=False, join_transaction_mode="create_savepoint"
            ) as db:
                yield db
    finally:
        await engine.dispose()
