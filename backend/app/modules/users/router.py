from typing import Annotated

from fastapi import APIRouter, Depends

from app.models import User
from app.modules.auth.dependencies import current_user
from app.modules.users.schemas import PublicUser

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me")
async def me(user: Annotated[User, Depends(current_user)]) -> PublicUser:
    return PublicUser.model_validate(user)
