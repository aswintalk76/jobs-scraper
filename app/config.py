"""Application configuration loaded from environment variables."""

from functools import lru_cache
from os import getenv

from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Centralized app settings for database and scraper configuration."""

    APP_NAME: str = "LinkedIn Jobs Scraper API"
    APP_VERSION: str = "1.0.0"
    API_PREFIX: str = "/api/v1"

    DB_HOST: str = getenv("DB_HOST", "localhost")
    DB_PORT: int = int(getenv("DB_PORT", "3306"))
    DB_USER: str = getenv("DB_USER", "root")
    DB_PASSWORD: str = getenv("DB_PASSWORD", "password")
    DB_NAME: str = getenv("DB_NAME", "job_scraper")

    SCRAPER_KEYWORDS: str = getenv(
        "SCRAPER_KEYWORDS", "Backend Developer,MERN Stack,Node.js"
    )
    SCRAPER_DEFAULT_LIMIT: int = int(getenv("SCRAPER_DEFAULT_LIMIT", "25"))
    LINKEDIN_SESSION_COOKIE: str = getenv(
        "LINKEDIN_SESSION_COOKIE", getenv("LI_AT_COOKIE", "")
    )

    CORS_ORIGINS: str = getenv("CORS_ORIGINS", "*")

    @property
    def mysql_url(self) -> str:
        """Build SQLAlchemy MySQL connection URL."""
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?charset=utf8mb4"
        )

    @property
    def default_keywords(self) -> list[str]:
        """Return cleaned default keywords list."""
        return [k.strip() for k in self.SCRAPER_KEYWORDS.split(",") if k.strip()]

    @property
    def cors_origins_list(self) -> list[str]:
        """Return CORS origins list from comma-separated env var."""
        if self.CORS_ORIGINS.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Provide cached settings instance."""
    return Settings()
