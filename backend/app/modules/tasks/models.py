from datetime import date, time
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Enum,
    Index,
    false,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import OwnedRecord

if TYPE_CHECKING:
    from app.modules.users.models import User


class Priority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Task(OwnedRecord):
    __tablename__ = "tasks"
    __table_args__ = (
        Index("ix_tasks_owner_day", "user_id", "date"),
        CheckConstraint("duration_minutes > 0", name="ck_task_duration"),
    )
    user: Mapped[User] = relationship(back_populates="tasks")
    date: Mapped[date]
    priority: Mapped[Priority] = mapped_column(
        Enum(
            Priority,
            name="tasks_priority",
            values_callable=lambda cls: [item.value for item in cls],
            validate_strings=True,
        ),
        server_default="medium",
    )
    title: Mapped[str]
    time: Mapped[time | None]
    category: Mapped[str | None]
    duration_minutes: Mapped[int | None]
    completed: Mapped[bool] = mapped_column(server_default=false())
