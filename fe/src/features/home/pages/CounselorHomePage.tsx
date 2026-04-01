import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, PlusCircle, History } from 'lucide-react';
import { getCounselorProfile, getConfirmedSchedules } from '@/features/mypage/counselor/api/mypageApi';
import UpcomingSessions from '@/components/main/UpcomingSessions';
import type { CounselorInfoResponse } from '@/types/api';
import type { Schedule } from '@/types/counselor';
import Footer from '@/components/layout/Footer'; // ⬅️ footer 추가

export default function CounselorHomePage() {
  const navigate = useNavigate();

  const [counselorInfo, setCounselorInfo] = useState<CounselorInfoResponse | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [profile, allSchedules] = await Promise.all([
          getCounselorProfile(),
          getConfirmedSchedules(),
        ]);
        setCounselorInfo(profile);
        setSchedules(allSchedules);
      } catch (error) {
        console.error('[API Error] Failed to fetch counselor data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const upcomingSchedules = schedules
    .filter((s) => s.status === 'CONFIRMED' || s.status === 'READY' || s.status === 'IN_PROGRESS')
    .sort((a, b) => {
      const timeA = a.startTime || (a.time ? a.time.split('-')[0] : '00:00');
      const timeB = b.startTime || (b.time ? b.time.split('-')[0] : '00:00');
      return new Date(`${a.date}T${timeA}`).getTime() - new Date(`${b.date}T${timeB}`).getTime();
    })
    .slice(0, 3);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-transparent">
        <div className="w-12 h-12 border-4 border-[#03346C]/20 border-t-[#03346C] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden">
      {/* Scrollable Content Area */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar">
        {/* main 내부 전체 높이 확보 */}
        <div className="min-h-full flex flex-col">

          {/* 실제 페이지 콘텐츠 */}
          <div className="flex-1">
            {/* [섹션 1] Hero */}
            <section className="min-h-[50vh] flex items-center" role="banner">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between py-8 gap-12">
                  <div className="max-w-md">
                    <h1
                      className="text-4xl md:text-5xl font-normal text-white leading-tight mb-4"
                      style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                      안녕하세요,
                      <br />
                      <span className="text-[#ffb84d]">{counselorInfo?.name}</span> 상담사님!
                    </h1>
                    <p className="text-white/95 text-xl md:text-2xl" style={{ fontFamily: "'Jua', sans-serif" }}>
                      오늘도 청소년들의 마음을 따뜻하게 보듬어주셔서 감사해요.
                    </p>
                  </div>

                  <div className="hidden md:flex flex-1 min-h-[500px] min-w-[600px] relative items-center justify-end">
                    <UpcomingSessions
                      role="COUNSELOR"
                      sessions={upcomingSchedules.map((s) => ({
                        id: s.id,
                        type: s.type,
                        title: s.title || s.category || '집단 상담',
                        partnerName: s.youthName,
                        date: s.date,
                        startTime: s.startTime || (s.time ? s.time.split('-')[0] : '00:00'),
                        time: s.time,
                        category: s.category,
                      }))}
                      isLoading={isLoading}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* [섹션 2] 업무 퀵 메뉴 */}
            <section className="w-full py-4 md:py-6 overflow-x-hidden flex justify-start" role="main">
              {/* 다가오는 카드(UpcomingSessions)와 완벽히 동일한 색상, 투명도, 블러 적용 */}
              <div className="inline-flex bg-white/80 backdrop-blur-3xl rounded-r-[50px] p-5 md:p-8 items-center gap-8 md:gap-14 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] border-y border-r border-white/60">

                {/* 제목 영역 */}
                <div className="flex-shrink-0 text-left px-4 md:pl-6">
                  <h2
                    className="text-lg md:text-2xl font-black text-[#03346C] leading-tight mb-1"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                  >
                    오늘도 고생 많으세요! <br className="hidden md:block" />
                    <span className="text-[#3D7EFF]">빠르게 관리해보세요.</span>
                  </h2>
                  <p className="text-[#5A8AB2] text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    Counselor Workspace
                  </p>
                </div>

                {/* 버튼 영역 */}
                <div className="flex items-center justify-start gap-6 md:gap-10 overflow-x-auto scrollbar-hide py-2 pr-6 border-l border-[#03346C]/10 pl-8">
                  <button
                    onClick={() => navigate('/counselor/notebook')}
                    className="flex flex-col items-center gap-3 w-[85px] md:w-[100px] flex-shrink-0 group cursor-pointer"
                  >
                    {/* 아이콘 컨테이너 - 크기 증가 */}
                    <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-1">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#DCEFEF] to-[#B8DFDF] flex items-center justify-center shadow-inner border border-white/20 transition-transform duration-500 group-hover:rotate-[8deg] drop-shadow-md">
                        <BookOpen className="w-6 h-6 md:w-7 md:h-7 text-[#2D5A5A]" />
                      </div>
                    </div>
                    <span className="text-[14px] md:text-[16px] font-black text-[#03346C] text-center leading-tight whitespace-nowrap opacity-80 group-hover:opacity-100 transition-all group-hover:translate-y-0.5">
                      상담 수첩 관리
                    </span>
                  </button>

                  <button
                    onClick={() => navigate('/counselor/group/create')}
                    className="flex flex-col items-center gap-3 w-[85px] md:w-[100px] flex-shrink-0 group cursor-pointer"
                  >
                    <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-1">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#F5E6D3] to-[#E9D5B8] flex items-center justify-center shadow-inner border border-white/20 transition-transform duration-500 group-hover:rotate-[8deg] drop-shadow-md">
                        <PlusCircle className="w-6 h-6 md:w-7 md:h-7 text-[#5A462D]" />
                      </div>
                    </div>
                    <span className="text-[14px] md:text-[16px] font-black text-[#03346C] text-center leading-tight whitespace-nowrap opacity-80 group-hover:opacity-100 transition-all group-hover:translate-y-0.5">
                      상담 개설
                    </span>
                  </button>

                  <button
                    onClick={() => navigate('/counselor/schedule')}
                    className="flex flex-col items-center gap-3 w-[85px] md:w-[100px] flex-shrink-0 group cursor-pointer"
                  >
                    <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-1">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#E1E7F5] to-[#C2CFE9] flex items-center justify-center shadow-inner border border-white/20 transition-transform duration-500 group-hover:rotate-[8deg] drop-shadow-md">
                        <History className="w-6 h-6 md:w-7 md:h-7 text-[#2D3E5A]" />
                      </div>
                    </div>
                    <span className="text-[14px] md:text-[16px] font-black text-[#03346C] text-center leading-tight whitespace-nowrap opacity-80 group-hover:opacity-100 transition-all group-hover:translate-y-0.5">
                      상담 상세 내역
                    </span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* ✅ footer는 main 내부 맨 아래 */}
          <Footer />
        </div>
      </main>
    </div>
  );
}
