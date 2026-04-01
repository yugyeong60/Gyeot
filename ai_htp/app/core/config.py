import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # API 설정
    API_TITLE: str = "AI Analysis API"
    API_VERSION: str = "1.0.0"
    
    # 모델 경로
    YOLO_MODEL_PATH: str = os.getenv("YOLO_MODEL_PATH", "weights/yolo/best.pt")
    CHATBOT_MODEL_PATH: str = os.getenv("CHATBOT_MODEL_PATH", "weights/chatbot/")
    
    # 기타 설정
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    class Config:
        env_file = ".env"

settings = Settings()
