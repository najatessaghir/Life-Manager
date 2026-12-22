from fastapi import APIRouter, Response

from app.modules.auth import service
from app.modules.auth.dependencies import Configuration, Session
from app.modules.auth.schemas import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse
from app.modules.users.schemas import PublicUser

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201)
async def register(data: RegisterRequest, db: Session) -> PublicUser:
    return PublicUser.model_validate(await service.register(db, data))


@router.post("/login")
async def login(
    data: LoginRequest, db: Session, config: Configuration, response: Response
) -> TokenResponse:
    response.headers["Cache-Control"] = "no-store"
    return await service.login(db, data, config)


@router.post("/refresh")
async def refresh(
    data: RefreshRequest, db: Session, config: Configuration, response: Response
) -> TokenResponse:
    response.headers["Cache-Control"] = "no-store"
    return await service.refresh(db, data.refresh_token.get_secret_value(), config)
