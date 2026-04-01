# 1. Build 단계
FROM node:20-alpine as builder
WORKDIR /app

# 패키지 설치 최적화
COPY package*.json ./
RUN npm ci

# Jenkins 인자 정의
ARG VITE_APP_SERVER_URL
ARG VITE_APP_LIVEKIT_URL
ARG VITE_APP_AI_SERVER_URL

# 빌드 시점에 Vite 환경 변수 주입
ENV VITE_APP_SERVER_URL=$VITE_APP_SERVER_URL
ENV VITE_APP_LIVEKIT_URL=$VITE_APP_LIVEKIT_URL
ENV VITE_APP_AI_SERVER_URL=$VITE_APP_AI_SERVER_URL

# 소스 복사 및 빌드
COPY . .
RUN npm run build

# 2. Run 단계
FROM nginx:alpine
# builder 단계에서 생성된 dist 폴더를 Nginx 경로로 복사
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]