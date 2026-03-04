from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./static_ad.db"
    ANTHROPIC_API_KEY: str = ""
    CANVA_API_TOKEN: str = ""
    CANVA_API_BASE: str = "https://api.canva.com/rest/v1"
    SECRET_KEY: str = "dev-secret-key"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
