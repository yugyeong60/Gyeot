from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import api
from app.api.v2 import api as api_v2

app = FastAPI(
    title="AI Analysis API",
    description="YOLO 이미지 분석 및 챗봇 API",
    version="1.0.0",
    root_path="/ai"
)

# CORS 설정 - 프론트엔드 도메인만 허용
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://i14a308.p.ssafy.io"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# v1 라우터 포함
app.include_router(api.router, prefix="/api/v1")
# v2 라우터 포함 (HTP 통합 분석)
app.include_router(api_v2.router, prefix="/api/v2")

@app.get("/")
def read_root():
    return {"message": "AI Analysis API is running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
