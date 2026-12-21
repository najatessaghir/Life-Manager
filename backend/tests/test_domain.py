import os
from collections.abc import AsyncIterator
from datetime import date, timedelta
from uuid import UUID, uuid4

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text
from sqlalchemy.engine import Connection
from sqlalchemy.exc import DBAPIError, IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from app.core.database import Base
from app.models import DailyCheckIn, Goal, Habit, HabitLog, Meal, Task, User


def test_domain_metadata():
    assert set(Base.metadata.tables) == {
        "users",
        "tasks",
        "habits",
        "habit_logs",
        "meals",
        "goals",
        "daily_checkins",
    }
    for table in Base.metadata.tables.values():
        assert table.c.id.primary_key and table.c.id.type.python_type is UUID
        assert table.c.created_at.type.timezone and table.c.updated_at.type.timezone
    assert set(inspect(User).relationships.keys()) == {
        "tasks",
        "habits",
        "meals",
        "goals",
        "daily_checkins",
    }
    assert inspect(Habit).relationships.habit_logs.mapper.class_ is HabitLog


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
            async with AsyncSession(conn) as db:
                yield db
    finally:
        await engine.dispose()


day = date(2026, 1, 1)


@pytest.mark.parametrize("session", [True], indirect=True)
async def test_roundtrip(session: AsyncSession):
    habit = Habit(name="Read", habit_logs=[HabitLog(date=day)])
    task = Task(title="Plan", date=day)
    user = User(
        email="one@example.org",
        tasks=[task],
        habits=[habit],
        meals=[Meal(date=day, kind="lunch")],
        goals=[Goal(title="Learn")],
        daily_checkins=[DailyCheckIn(date=day, energy="high")],
    )
    session.add(user)
    await session.flush()
    assert habit.habit_logs[0].user_id == user.id
    assert task.priority == "medium" and not task.completed
    assert task.created_at.utcoffset() == timedelta()
    await session.execute(text("DELETE FROM users WHERE id=:id"), {"id": user.id})
    for table in Base.metadata.tables.values():
        assert not await session.scalar(table.select().limit(1))


@pytest.mark.parametrize(
    "case", ["email", "checkin", "log", "owner", "zero", "negative", "missing"]
)
async def test_constraints(session: AsyncSession, case: str):
    habit = Habit(name="Read", habit_logs=[HabitLog(date=day)])
    first = User(
        email="a@example.org",
        habits=[habit],
        daily_checkins=[DailyCheckIn(date=day, energy="normal")],
    )
    second = User(email="b@example.org")
    session.add_all([first, second])
    await session.flush()
    invalid = {
        "email": User(email=first.email),
        "checkin": DailyCheckIn(user_id=first.id, date=day, energy="low"),
        "log": HabitLog(user_id=first.id, habit_id=habit.id, date=day),
        "owner": HabitLog(user_id=second.id, habit_id=habit.id, date=day),
        "zero": Task(user_id=first.id, title="Plan", date=day, duration_minutes=0),
        "negative": Task(user_id=first.id, title="Plan", date=day, duration_minutes=-1),
        "missing": Goal(title="Learn", user_id=uuid4()),
    }
    session.add(invalid[case])
    with pytest.raises(IntegrityError) as error:
        await session.flush()
    expected = {
        "email": "23505",
        "checkin": "23505",
        "log": "23505",
        "owner": "23503",
        "missing": "23503",
        "zero": "23514",
        "negative": "23514",
    }
    assert error.value.orig.sqlstate == expected[case]


@pytest.mark.parametrize("enum", ["tasks_priority", "meals_kind", "checkins_energy"])
async def test_invalid_enum(session: AsyncSession, enum: str):
    with pytest.raises(DBAPIError) as error:
        await session.execute(text(f"SELECT CAST('invalid' AS {enum})"))
    assert error.value.orig.sqlstate == "22P02"
