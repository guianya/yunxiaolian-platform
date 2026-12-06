"""Application configuration, loaded from environment variables / .env file."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="YXL_", env_file=".env", extra="ignore")

    # Database. Defaults to local SQLite for zero-config development;
    # docker-compose sets a PostgreSQL DSN for production-like deployments.
    # Examples:
    #   sqlite:///./yunxiaolian.db
    #   postgresql+psycopg://yunxiaolian:yunxiaolian@db:5432/yunxiaolian
    database_url: str = "sqlite:///./yunxiaolian.db"

    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 days

    # Comma-separated CORS origins. "*" is fine for demo, restrict in production.
    cors_origins: str = "*"

    # Seed demo data on startup when the database is empty.
    seed_demo_data: bool = True


@lru_cache
def get_settings() -> Settings:
    return Settings()
