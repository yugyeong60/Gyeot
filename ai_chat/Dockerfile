# 1. 파이썬 3.11 Slim
FROM python:3.11-slim

# 2. 작업 폴더 설정
WORKDIR /code

# 3. 필수 시스템 라이브러리 설치 (OpenCV/GL 관련)
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# 4. 의존성 설치
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# 5. 소스 복사
COPY . .

ENV PYTHONUNBUFFERED=1
# [수정 2] 파이썬이 현재 폴더(/code)를 패키지 경로로 인식하도록 강제 설정
ENV PYTHONPATH=/code


# 7. 포트 노출 (8010)
EXPOSE 8010

# 8. 서버 실행
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8010","--reload"]