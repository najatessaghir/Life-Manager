from datetime import date
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    Enum,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import OwnedRecord

if TYPE_CHECKING:
    from app.modules.users.models import User


class Energy(StrEnum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"


class DailyCheckIn(OwnedRecord):
    __tablename__ = "daily_checkins"
    __table_args__ = (UniqueConstraint("user_id", "date"),)
    user: Mapped[User] = relationship(back_populates="daily_checkins")
    date: Mapped[date]
    energy: Mapped[Energy] = mapped_column(
        Enum(
            Energy,
            name="checkins_energy",
            values_callable=lambda cls: [item.value for item in cls],
            validate_strings=True,
        )
    )
    notes: Mapped[str | None]
