from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    APP_NAME: str = "CARELINK"
    APP_ENV: str = "development"
    DATABASE_URL: str = "sqlite:///./carelink.db"
    SECRET_KEY: str = "change-this-secret"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    CORS_ORIGINS: str = "http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @property
    def cors_list(self):
        return [x.strip() for x in self.CORS_ORIGINS.split(",")]

settings = Settings()
