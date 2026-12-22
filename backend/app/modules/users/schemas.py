from datetime import datetime, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class PublicUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    email: str
    name: str | None
    wake_time: time | None
    sleep_time: time | None
    food_preferences: list[str] | None
    interests: list[str] | None
    created_at: datetime
    updated_at: datetime
