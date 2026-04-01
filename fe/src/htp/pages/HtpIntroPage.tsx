// NL_D_09 HTP 그림 심리 검사 인트로 페이지
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '@/components/layout/AppHeader';
import { SectionCard } from '@/components/common';
import { Button } from '@/components/ui/button';
import mainBg from '@/assets/main-bg.jpg';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import video from '@/assets/video.mp4';

export default function HtpIntroPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const handleStartTest = () => {
    navigate('/public/htp/form');
  };

  const carouselItems = [
    { emoji: '🏠', title: '집 (House)', desc: '가정환경과 가족 관계' },
    { emoji: '🌳', title: '나무 (Tree)', desc: '무의식적 자아와 성장' },
    { emoji: '👤', title: '사람 (Person)', desc: '현실적 자아와 대인관계' },
  ];

  return (
    <div className="h-dvh w-full flex flex-col relative overflow-hidden text-[#03346C] antialiased selection:bg-[#03346C]/10">
      {/* 배경 */}
      <div className="fixed inset-0 -z-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url(${mainBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
      </div>

      {/* 헤더 */}
      <div className="z-50 shrink-0">
        <AppHeader />
      </div>

      {/* ✅ 여기만 스크롤 + 커스텀 스크롤바 */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar px-2 sm:px-4 lg:px-6 py-8">
        {/* ⭐ 내용이 짧을 땐 가운데로, 길면 자연스럽게 위부터 스크롤 */}
        <div className="min-h-full flex items-center justify-center">
          <div className="w-full max-w-6xl space-y-8 animate-fade-in-up">
            <div className="text-center pt-6 mb-8">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03346C] via-[#0455A8] to-[#5A8AB2] drop-shadow-sm">
                  그림 심리 검사
                </span>
                <span className="block text-2xl md:text-3xl mt-2 text-[#5A8AB2]/90 font-bold">
                  HTP Test
                </span>
              </h1>
              <p className="text-[#011E4F]/70 text-base md:text-lg font-medium max-w-2xl mx-auto">
                마음 속 이야기를 그림으로 표현하고, AI가 분석해드려요
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 lg:gap-8 mb-24">
              {/* 그림 심리 검사란? - 캐러셀 */}
              <SectionCard
                title="그림 심리 검사란?"
                className="bg-white/75 backdrop-blur-2xl shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] rounded-[48px] border border-white/80 hover:bg-white/85 transition-all duration-500 h-full overflow-hidden group flex flex-col"
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#5A8AB2]/20 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />

                <div className="flex-1 flex flex-col justify-center relative">
                  <p className="text-[#011E4F] leading-relaxed text-lg m-10 relative text-center">
                    <span className="font-bold text-[#03346C] text-base">HTP 검사</span>는 집, 나무, 사람을 그리며
                    <br />
                    내면의 심리를 알아보는 검사입니다.
                  </p>

                  <AnimatePresence mode="wait">
                    {carouselItems.map(
                      (item, index) =>
                        index === currentStep && (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col items-center justify-center p-14 rounded-3xl border border-white/50 shadow-sm mx-4 relative overflow-hidden"
                          >
                            <div className="w-full h-full absolute inset-0 bg-gradient-to-br from-[#5A8AB2]/5 to-[#03346C]/5 opacity-50 -z-10" />
                            <span className="text-6xl mb-4 drop-shadow-sm">{item.emoji}</span>
                            <h3 className="font-bold text-[#03346C] text-xl mb-2">{item.title}</h3>
                            <p className="text-[#5A8AB2] font-medium">{item.desc}</p>
                          </motion.div>
                        )
                    )}
                  </AnimatePresence>

                  {/* Navigation Buttons */}
                  <div className="flex justify-center items-center gap-6 mt-10">
                    <button
                      onClick={() =>
                        setCurrentStep((prev) => (prev - 1 + carouselItems.length) % carouselItems.length)
                      }
                      className="p-2 rounded-full hover:bg-gray-100 transition-colors text-[#03346C]"
                      aria-label="이전"
                    >
                      <ChevronLeft size={24} />
                    </button>

                    <div className="flex gap-2">
                      {carouselItems.map((_, idx) => (
                        <div
                          key={idx}
                          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${idx === currentStep ? 'bg-[#03346C] w-6' : 'bg-gray-300'
                            }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => setCurrentStep((prev) => (prev + 1) % carouselItems.length)}
                      className="p-2 rounded-full hover:bg-gray-100 transition-colors text-[#03346C]"
                      aria-label="다음"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </div>
              </SectionCard>

              {/* 검사 진행 방법 - 세로 긴 영상 */}
              <SectionCard
                title="검사 진행 방법"
                className="bg-white/75 backdrop-blur-2xl shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] rounded-[48px] border border-white/80 hover:bg-white/85 transition-all duration-500 h-full overflow-hidden group"
              >
                <div className="absolute -top-10 -left-10 w-48 h-48 bg-gradient-to-br from-[#03346C]/15 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />

                <div className="relative w-full h-full flex items-center justify-center p-4">
                  <video
                    src={video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls={false}
                    preload="auto"
                    className="w-full h-[480px] rounded-3xl shadow-md border border-white/60 object-cover"
                  />
                </div>
              </SectionCard>
            </div>

            <div className="mt-12 flex justify-center pb-10">
              <Button
                onClick={handleStartTest}
                className="bg-[#03346C]  text-white hover:bg-[#0455A8] px-20 py-8 rounded-2xl text-2xl font-black shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3"
                style={{ fontFamily: "'Jua', sans-serif" }}
              >
                검사 시작하기
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* <ChatbotLauncher /> */}
    </div>
  );
}
