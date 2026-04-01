from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import api
import logging
from fastapi.exceptions import RequestValidationError
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger("uvicorn")
app = FastAPI(
    title="AI Analysis API",
    description="챗봇 API",
    version="1.0.0",
    root_path="/chatai"    # 👈 [핵심] 이 줄만 추가하면 됩니다!
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# v1 라우터 포함
app.include_router(api.router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "AI Analysis API is running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}


# [추가할 코드] 422 에러 발생 시 로그를 찍어주는 핸들러
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # 에러 내용을 로그에 상세히 출력
    logger.error("============== [422 Validation Error] ==============")
    logger.error(f"1. Error Details: {exc.errors()}")  # 어떤 필드가 틀렸는지
    logger.error(f"2. Request Body: {exc.body}")  # 실제 들어온 데이터
    logger.error("====================================================")

    # 클라이언트에게도 상세 내용 반환
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "body": exc.body},
    )