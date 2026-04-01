# AI Analysis API

YOLO 이미지 분석 및 챗봇 API 서버

## 프로젝트 구조

```
.
├── app/
│   ├── main.py              # FastAPI 실행 엔트리포인트
│   ├── api/                 # API 라우팅 계층
│   │   ├── v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── yolo.py   # YOLO 관련 API
│   │   │   │   └── chat.py   # 챗봇 관련 API
│   │   │   └── api.py        # 라우터 통합 관리
│   ├── core/                # 설정 및 공통 모듈
│   │   └── config.py        # 환경 변수 및 설정
│   ├── models/              # AI 모델 로드 및 추론 로직
│   │   ├── yolo_model.py    # YOLO 모델 로드 및 전처리/후처리
│   │   └── chat_model.py    # 챗봇(LLM/NLP) 모델 로드 및 체인
│   ├── schemas/             # Pydantic 데이터 모델
│   │   ├── yolo.py
│   │   └── chat.py
│   └── services/            # 비즈니스 로직
│       ├── yolo_service.py
│       └── chat_service.py
├── weights/                 # 모델 가중치 파일
│   ├── yolo/
│   └── chatbot/
├── tests/                   # 테스트 코드
├── .env                     # 환경 변수 파일
├── requirements.txt         # 의존성 패키지 목록
└── README.md
```

## 설치

### 1. 의존성 설치

```bash
pip install -r requirements.txt
```

### 2. 환경 변수 설정

`.env` 파일에서 필요한 설정을 수정합니다.

```
YOLO_MODEL_PATH=weights/yolo/best.pt
CHATBOT_MODEL_PATH=weights/chatbot/
DEBUG=False
```

## 실행

### FastAPI 서버 실행

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 접속

- API 문서: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API 엔드포인트

### YOLO 이미지 분석

**POST** `/api/v1/yolo/analyze`
- 이미지 업로드 및 분석
- 요청: 이미지 파일 (multipart/form-data)
- 응답: 탐지 결과 (JSON)

**GET** `/api/v1/yolo/health`
- YOLO 모델 상태 확인

### 챗봇

**POST** `/api/v1/chat/send`
- 메시지 전송 및 응답 받기
- 요청: `{"message": "...", "include_history": false}`
- 응답: `{"response": "...", "history": [...]}`

**POST** `/api/v1/chat/clear`
- 대화 히스토리 초기화

**GET** `/api/v1/chat/history`
- 대화 히스토리 조회

**GET** `/api/v1/chat/health`
- 챗봇 모델 상태 확인

## 모델 파일

### YOLO 모델
`weights/yolo/` 디렉토리에 학습된 모델 가중치를 저장합니다.
- `best.pt` (YOLOv8 모델 파일)

### 챗봇 모델
`weights/chatbot/` 디렉토리에 모델 파일을 저장합니다.
- Hugging Face 모델 또는 사용자 정의 모델

## 개발

### 테스트 실행

```bash
pytest tests/
```

### 코드 포맷팅

```bash
black app/
```

## 라이선스

MIT License
