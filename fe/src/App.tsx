import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from '@/home/pages/LandingPage';
import YouthHomePage from '@/home/pages/YouthHomePage';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import VideoRoom from '@/rtc/components/VideoRoom';

export function App() {
    return (
        <BrowserRouter>
            {/* 페이지 라우팅 */}
            <Routes>
                {/* 랜딩 페이지 (기본) */}
                <Route path="/" element={<LandingPage />} />

                {/* 청소년용 홈페이지 */}
                <Route path="/youth" element={<YouthHomePage />} />

                {/* 화상상담 페이지 */}
                <Route path="/consultation" element={<VideoRoom />} />
            </Routes>

            {/* 챗봇 런처 - 모든 페이지에서 표시 */}
            <ChatbotLauncher />
        </BrowserRouter>
    );
}

export default App;