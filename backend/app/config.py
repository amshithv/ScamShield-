"""Environment and application settings for SCAMSHIELD AI."""

from functools import lru_cache
from pathlib import Path
from typing import Annotated

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

ROOT_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
BACKEND_ENV_PATH = Path(__file__).resolve().parents[1] / ".env"


class Settings(BaseSettings):
    """Application configuration loaded from environment variables or .env files."""

    app_name: str = Field(default="SCAMSHIELD AI")
    app_env: str = Field(default="development")
    app_version: str = Field(default="0.2.0")
    backend_host: str = Field(default="127.0.0.1")
    backend_port: int = Field(default=8000)
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )
    gemini_api_key: str | None = Field(default=None)
    gemini_model: str = Field(default="gemini-3.8-flash")
    gemini_timeout_seconds: float = Field(default=15.0)

    model_config = SettingsConfigDict(
        env_file=(str(ROOT_ENV_PATH), str(BACKEND_ENV_PATH)),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> list[str]:
        """Accept a comma-separated string or list of origin URLs without trailing slashes."""
        if isinstance(value, str):
            return [origin.strip().rstrip("/") for origin in value.split(",") if origin.strip()]
        if isinstance(value, list):
            return [str(origin).strip().rstrip("/") for origin in value if str(origin).strip()]
        return ["http://localhost:5173", "http://127.0.0.1:5173"]

    @field_validator("gemini_model", mode="before")
    @classmethod
    def default_gemini_model_if_blank(cls, value: object) -> str:
        """Fallback to default Gemini model if env var is empty."""
        if isinstance(value, str) and value.strip():
            return value.strip()
        return "gemini-3.8-flash"

    @property
    def is_gemini_configured(self) -> bool:
        """Report whether a non-empty Gemini API key is configured without exposing it."""
        return bool(self.gemini_api_key and self.gemini_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
