"""
v1 API 라우터 통합 관리
"""
from fastapi import APIRouter
from app.api.v1.endpoints import chat

router = APIRouter()

# 챗봇 라우터 포함
router.include_router(chat.router, prefix='/chat', tags=['chat'])
