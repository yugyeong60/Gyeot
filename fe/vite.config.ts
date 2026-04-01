import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'  // ← 여기만 -swc 추가!
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  define: {
    // 기존 백엔드 URL 주입
    'import.meta.env.VITE_APP_SERVER_URL': JSON.stringify(process.env.VITE_APP_SERVER_URL || 'https://i14a308.p.ssafy.io/be'),
    // ✅ 추가: AI 서버 URL 주입 (Jenkins 환경 변수와 매핑)
    'import.meta.env.VITE_APP_AI_SERVER_URL': JSON.stringify(process.env.VITE_APP_AI_SERVER_URL || 'https://i14a308.p.ssafy.io/ai'),
    // 추가: LiveKit URL 주입
    'import.meta.env.VITE_APP_LIVEKIT_URL': JSON.stringify(process.env.VITE_APP_LIVEKIT_URL || 'wss://i14a308.p.ssafy.io/livekit'),
  },
  server: {
    proxy: {
      '/api/v2': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/chat': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept;
          if (accept && accept.includes('text/html')) {
            return req.url;
          }
        },
      }
    },
  },
})