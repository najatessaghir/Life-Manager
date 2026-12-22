from datetime import time
from typing import TYPE_CHECKING

from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import Record

if TYPE_CHECKING:
    from app.modules.checkins.models import DailyCheckIn
    from app.modules.goals.models import Goal
    from app.modules.habits.models import Habit
    from app.modules.meals.models import Meal
    from app.modules.tasks.models import Task


class User(Record):
    __tablename__ = "users"
    email: Mapped[str] = mapped_column(unique=True, index=True)
    name: Mapped[str | None]
    # Pre-authentication users cannot sign in until a credential is assigned.
    password_hash: Mapped[str | None]
    wake_time: Mapped[time | None]
    sleep_time: Mapped[time | None]
    food_preferences: Mapped[list[str] | None] = mapped_column(JSONB)
    interests: Mapped[list[str] | None] = mapped_column(JSONB)
    tasks: Mapped[list[Task]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    habits: Mapped[list[Habit]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    meals: Mapped[list[Meal]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    goals: Mapped[list[Goal]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    daily_checkins: Mapped[list[DailyCheckIn]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
