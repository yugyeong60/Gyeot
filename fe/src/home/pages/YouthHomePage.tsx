import { useState, useEffect } from 'react';
import AppHeader from "@/components/layout/AppHeader";
import Footer from "@/components/layout/Footer";
import FeatureButtons from "@/components/main/FeatureButtons";
import UpcomingSessions from "@/components/main/UpcomingSessions";
import mainBg from "@/assets/main-bg.jpg";

import { useAuthStore } from '@/features/auth/store/authStore';
import { useYouthInfo, useYouthCounselings } from '@/features/youth/hooks/useYouthData';

const serviceSlides = [
  {
    title: "AI 상담",
    subtitle: "24시간 언제든지, 부담 없이 이야기를 시작하세요.",
    desc: "갑자기 불안해질 때, 누군가에게 바로 말하기 어려운 고민이 있을 때 간편하게 대화를 시작할 수 있습니다.",
    color: "text-blue-400"
  },
  {
    title: "개인 상담",
    subtitle: "전문 상담사와 1:1로 깊이 있는 상담",
    desc: "얼굴 노출이 부담스럽다면 아바타를 통해 참여할 수도 있습니다. 나에게 편한 방식으로 고민을 차분히 이야기하세요.",
    color: "text-emerald-400"
  },
  {
    title: "집단 상담",
    subtitle: "또래 친구들과 함께 나누는 마음",
    desc: "서로의 이야기를 들으며 공감하고, 나만 이런 고민을 하는 게 아니라는 사실을 느낄 수 있습니다.",
    color: "text-rose-400"
  },
  {
    title: "그림 심리 검사 (HTP)",
    subtitle: "그림으로 내 마음 상태를 살펴보세요.",
    desc: "말로 표현하기 어려운 감정도 그림을 통해 자연스럽게 드러납니다. 검사 결과를 통해 나의 마음 상태를 확인해보세요.",
    color: "text-orange-400"
  }
];

export default function YouthHomePage() {
  const { user } = useAuthStore();
  const { data: youthInfo } = useYouthInfo();
  const { data: counselings } = useYouthCounselings();
  const [currentSlide, setCurrentSlide] = useState(0);

  const displayName = youthInfo?.nickname || user?.name || '친구';

  const hasUpcoming = counselings?.some(c =>
    ['READY', 'APPROVED', 'CONFIRMED', 'IN_PROGRESS', 'WAITING'].includes(c.status)
  );

  useEffect(() => {
    if (!hasUpcoming) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % serviceSlides.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [hasUpcoming]);

  return (
    // ✅ 최선의 선택: 페이지 레벨에서 overflow-x-hidden + 내부 음수 마진 제거 + 오른쪽 패널 안전 클램프
    <div className="h-dvh w-full flex flex-col relative overflow-x-hidden">
      {/* Background fixed */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat -z-20"
        style={{ backgroundImage: `url(${mainBg})` }}
      />

      {/* Header fixed 영역 */}
      <div className="z-50 shrink-0">
        <AppHeader />
      </div>

      {/* main only scroll */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar">
        {/* ✅ 핵심: min-h-full + flex-col, Footer는 mt-auto */}
        <div className="min-h-full flex flex-col">
          {/* Content */}
          <section className="min-h-[50vh] flex items-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="flex flex-col md:flex-row items-center justify-between py-8 gap-12">
                {/* 왼쪽: 환영 텍스트 */}
                <div className="max-w-md">
                  <h1
                    className="text-4xl md:text-5xl font-normal text-white leading-tight mb-4 drop-shadow-lg"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                  >
                    안녕하세요,<br />
                    <span className="text-[#ffb84d]">{displayName}</span>님!
                  </h1>
                  <p
                    className="text-white text-xl drop-shadow-md mb-2"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                  >
                    오늘 마음은 어떤가요? 곁에서 함께 이야기 나눠요.
                  </p>
                </div>

                {/* 오른쪽 */}
                {/* ✅ -mr-12 / -mr-20 제거 (가로 스크롤의 1순위 원인) */}
                {/* ✅ min-w-0 + overflow-hidden으로 내부 요소가 튀어나와도 가로 스크롤 방지 */}
                <div className="hidden md:flex flex-1 min-h-[380px] min-w-[600px] relative items-center justify-end">
                  {hasUpcoming ? (
                    <UpcomingSessions
                      role="YOUTH"
                      sessions={
                        counselings?.filter(c =>
                          ['READY', 'APPROVED', 'CONFIRMED', 'IN_PROGRESS', 'WAITING'].includes(c.status)
                        )
                          .sort(
                            (a, b) =>
                              new Date(`${a.date}T${a.time}`).getTime() -
                              new Date(`${b.date}T${b.time}`).getTime()
                          )
                          .slice(0, 3)
                          .map(c => ({
                            id: c.counselingId,
                            type: c.type,
                            title: c.title || c.category || '상담',
                            partnerName: c.counselorNickname || (c as any).counselorName || '상담사',
                            date: c.date,
                            startTime: c.time,
                            time: `${c.time}-${c.endTime || ''}`,
                            category: c.category || ''
                          })) || []
                      }
                    />
                  ) : (
                    // ✅ 오른쪽 패널 폭이 컨테이너를 넘지 않게: w-full + max-w-sm 유지
                    <div className="w-full max-w-sm h-64 relative">
                      {serviceSlides.map((slide, index) => (
                        <div
                          key={index}
                          className={`absolute inset-0 transition-all duration-1000 transform ${index === currentSlide
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-8 pointer-events-none"
                            }`}
                        >
                          <div className="bg-white/75 backdrop-blur-2xl p-8 rounded-[40px] border border-white/80 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] h-full flex flex-col justify-center">
                            <span className={`text-sm font-bold mb-2 ${slide.color}`}>Service 0{index + 1}</span>
                            <h3
                              className="text-[#03346C] text-2xl font-black mb-2"
                              style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                              {slide.title}
                            </h3>
                            <p className="text-[#5A8AB2] text-[14px] font-bold mb-2">{slide.subtitle}</p>
                            <p className="text-[#03346C]/80 text-sm leading-relaxed break-keep font-medium">{slide.desc}</p>
                          </div>
                        </div>
                      ))}
                      {/* ✅ 인디케이터도 넘침 방지: bottom을 0 이상으로 (음수 위치가 가끔 넘침 유발) */}
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-6 flex gap-2">
                        {serviceSlides.map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full transition-all ${i === currentSlide ? "bg-[#ffb84d] w-6" : "bg-white/30"
                              }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="py-8">
            <FeatureButtons />
          </section>

          {/* ✅ Footer가 남는 높이를 먹고 바닥으로 내려가게 */}
          <div className="mt-auto">
            <Footer />
          </div>
        </div>
      </main>
    </div>
  );
}
