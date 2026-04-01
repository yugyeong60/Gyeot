from fastapi import APIRouter
from app.api.v1.endpoints import yolo, chat

# main.py에서 불러오는 이름과 동일하게 'router'로 설정
router = APIRouter()

# 각 기능별 라우터 등록
router.include_router(yolo.router, prefix="/yolo", tags=["YOLO Analysis"])
router.include_router(chat.router, prefix="/chat", tags=["Chatbot"])