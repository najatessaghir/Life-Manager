from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import PositiveInt, PostgresDsn, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    database_url: PostgresDsn
    jwt_secret: SecretStr
    jwt_algorithm: Literal["HS256"] = "HS256"
    access_token_expire_minutes: PositiveInt = 30
    refresh_token_expire_days: PositiveInt = 7

    @field_validator("jwt_secret")
    @classmethod
    def validate_key(cls, secret: SecretStr) -> SecretStr:
        key = secret.get_secret_value().strip()
        if len(key) < 32 or key == "replace-with-a-secure-random-secret":
            raise ValueError("Set JWT_SECRET to a random secret of at least 32 characters")
        return secret

    cors_origins: list[str] = ["http://localhost:8081", "http://127.0.0.1:8081"]


@lru_cache
def get_settings() -> Settings:
    return Settings()
