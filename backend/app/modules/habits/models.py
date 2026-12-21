from datetime import date
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import (
    ForeignKeyConstraint,
    Index,
    UniqueConstraint,
    true,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import OwnedRecord

if TYPE_CHECKING:
    from app.modules.users.models import User


class Habit(OwnedRecord):
    __tablename__ = "habits"
    __table_args__ = (
        Index("ix_habits_owner_active", "user_id", "is_active"),
        UniqueConstraint("id", "user_id"),
    )
    user: Mapped[User] = relationship(back_populates="habits")
    is_active: Mapped[bool] = mapped_column(server_default=true())

    name: Mapped[str]
    description: Mapped[str | None]
    habit_logs: Mapped[list[HabitLog]] = relationship(
        back_populates="habit", cascade="all, delete-orphan", passive_deletes=True
    )


class HabitLog(OwnedRecord):
    __tablename__ = "habit_logs"
    __table_args__ = (
        ForeignKeyConstraint(
            ["habit_id", "user_id"], ["habits.id", "habits.user_id"], ondelete="CASCADE"
        ),
        UniqueConstraint("habit_id", "user_id", "date"),
        Index("ix_habit_logs_owner_day", "user_id", "date"),
    )
    habit_id: Mapped[UUID]
    date: Mapped[date]
    habit: Mapped[Habit] = relationship(back_populates="habit_logs")
    user: Mapped[User] = relationship(viewonly=True)
