from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import (
    Index,
    true,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.records import OwnedRecord

if TYPE_CHECKING:
    from app.modules.users.models import User


class Goal(OwnedRecord):
    __tablename__ = "goals"
    __table_args__ = (Index("ix_goals_owner_active", "user_id", "is_active"),)
    user: Mapped[User] = relationship(back_populates="goals")
    is_active: Mapped[bool] = mapped_column(server_default=true())

    title: Mapped[str]
    target_date: Mapped[date | None]
