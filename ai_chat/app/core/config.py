from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
import os

env_state = os.getenv("ENV_STATE", "dev")


class Settings(BaseSettings):
    GMS_API_KEY: str = Field(..., description="GMS API Key")
    GMS_BASE_URL: str = Field(..., description="GMS Base URL")
    MODEL_PATH: str = "./weight/best_model.pth"  # 기본값 설정
    BASE_MODEL_NAME: str = "klue/roberta-base"
    REDIS_HOST: str = "localhost"  # 기본값
    REDIS_PORT: int = 6379

    DEBUG: bool = False

    model_config = SettingsConfigDict(
        env_file=(".env", f".env.{env_state}", ".env.local"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
