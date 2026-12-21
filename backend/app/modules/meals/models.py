from datetime import date, time
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    Enum,
    Index,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import OwnedRecord

if TYPE_CHECKING:
    from app.modules.users.models import User


class Kind(StrEnum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    SNACK = "snack"
    DINNER = "dinner"


class Meal(OwnedRecord):
    __tablename__ = "meals"
    __table_args__ = (Index("ix_meals_owner_day", "user_id", "date"),)
    user: Mapped[User] = relationship(back_populates="meals")
    date: Mapped[date]
    kind: Mapped[Kind] = mapped_column(
        Enum(
            Kind,
            name="meals_kind",
            values_callable=lambda cls: [item.value for item in cls],
            validate_strings=True,
        )
    )
    name: Mapped[str | None]
    description: Mapped[str | None]
    time: Mapped[time | None]
