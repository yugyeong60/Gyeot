import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from "@/components/layout/AppHeader";
import Footer from "@/components/layout/Footer";
import FeatureButtons from "@/components/main/FeatureButtons";
import GovernmentServicesSection from "@/components/main/GovernmentServicesSection";
import ChatbotLauncher from "@/chatbot/components/ChatbotLauncher";
import mainBg from "@/assets/main-bg.jpg";
import { useAuthStore } from '@/features/auth/store/authStore';

import LoginForm from '@/features/auth/components/LoginForm';

export default function PublicLandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'YOUTH') {
        navigate('/youth', { replace: true });
      } else if (user.role === 'COUNSELOR') {
        navigate('/counselor', { replace: true });
      } else if (!user.role || user.role === 'CLIENT') {
        logout();
      }
    }
  }, [isAuthenticated, user, navigate, logout]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* ✅ 헤더를 섹션 밖으로 분리 */}
      <AppHeader />

      {/* 섹션 1: 히어로 (곰돌이 밤하늘 배경) */}
      <section
        className="relative min-h-[70vh] flex items-center bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{ backgroundImage: `url(${mainBg})` }}
      >
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="flex flex-col lg:flex-row items-center justify-between w-full h-full gap-12 lg:gap-0 pt-10 sm:pt-0">
            {/* Left: Text Content */}
            <div className="text-center lg:text-left flex-1 lg:pl-12 -mt-16">
              <h1 className="text-4xl md:text-5xl font-normal text-white leading-tight mb-4" style={{ fontFamily: "'Jua', sans-serif" }}>
                안녕하세요,<br />
                처음 오셨나요?
              </h1>
              <p className="text-[#ffb84d] text-2xl" style={{ fontFamily: "'Jua', sans-serif" }}>
                당신의 마음이 쉴 수 있도록 따뜻한 곁이 되어드릴게요.
              </p>
            </div>

            {/* Right: Login Form */}
            <div className="flex-1 flex justify-center lg:justify-end lg:pr-12 w-full max-w-md lg:max-w-none">
              <div className="w-full max-w-sm">
                <LoginForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 섹션 2: FeatureButtons */}
      <section className="bg-white py-16 text-black relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-2xl font-bold mb-8 text-center text-[#03346C]">
            곁과 함께하는 서비스
          </h2>
          <div className="flex justify-center">
            <FeatureButtons />
          </div>
        </div>
      </section>

      {/* 섹션 3: 정부 지원 서비스 */}
      <GovernmentServicesSection />

      {/* 챗봇 */}
      <ChatbotLauncher />

      {/* Footer */}
      <Footer />
    </div>
  );
}
