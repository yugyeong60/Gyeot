# 1. 파이썬 3.11 Slim
FROM python:3.11-slim

# 2. 작업 폴더 설정
WORKDIR /app

# 3. OpenCV/YOLO 필수 시스템 라이브러리 설치
# ★ 수정됨: libgl1-mesa-glx -> libgl1 (최신 데비안 대응)
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    && rm -rf /var/lib/apt/lists/*

# 4. 의존성 설치
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# 5. 소스 복사
COPY . .

# 6. 환경변수 설정 (로그 바로 출력되게 함)
ENV PYTHONUNBUFFERED=1

# 7. 포트 노출
EXPOSE 8000

# 8. 서버 실행
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]