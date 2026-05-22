from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Always load .env from the project root (not the process cwd).
_PROJECT_ROOT = Path(__file__).resolve().parent.parent
_ENV_FILE = _PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    supabase_jwt_secret: str = ""
    groq_api_key: str = ""

    @field_validator("groq_api_key", mode="before")
    @classmethod
    def _strip_groq_api_key(cls, value: object) -> str:
        if value is None:
            return ""
        return str(value).strip()
    groq_vision_model: str = "meta-llama/llama-4-scout-17b-16e-instruct"
    app_env: str = "development"
    cors_origins: str = "http://127.0.0.1:8000"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
