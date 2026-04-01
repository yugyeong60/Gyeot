import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import AppHeader from '@/components/layout/AppHeader';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import { Button } from '@/components/ui/button';
import { ScheduleCalendar } from '@/components/common';
import mainBg from '@/assets/main-bg.jpg';
import { Search, ChevronLeft, ChevronRight, Calendar, Clock, Users } from 'lucide-react';
import { getGroupSessions, getMyCounselingHistory } from '@/counseling/api/counselingApi';
import { getCounselorProfile } from '@/features/counselor/api/counselorApi';
import { type CounselingSession } from '@/types/counselor';
import GroupApplyModal from '@/counseling/components/GroupApplyModal';
import ApplyResultModal from '@/counseling/components/ApplyResultModal';

const ITEMS_PER_PAGE = 6;

export default function YouthGroupListPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sessions, setSessions] = useState<CounselingSession[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [appliedIds, setAppliedIds] = useState<Set<number>>(new Set());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [scheduledDates, setScheduledDates] = useState<Date[]>([]);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [selectedSessionForModal, setSelectedSessionForModal] = useState<CounselingSession | null>(null);
  const [resultData, setResultData] = useState<{
    date: string;
    time: string;
    counselor: string;
    note: string;
    type: string;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsData, historyData] = await Promise.all([getGroupSessions(), getMyCounselingHistory()]);

        const uniqueDates = Array.from(new Set(sessionsData.map((s) => s.date))).map((dateStr) => new Date(dateStr));
        setScheduledDates(uniqueDates);

        const sessionsWithProfiles = await Promise.all(
          sessionsData.map(async (session) => {
            try {
              const cId = Number(session.counselorId);
              if (!cId) return session;
              const profile = await getCounselorProfile(cId);
              return { ...session, counselorProfile: profile };
            } catch (err) {
              return session;
            }
          })
        );

        setSessions(sessionsWithProfiles);

        const myIds = new Set(historyData.map((h) => h.counselingId));
        setAppliedIds(myIds);
      } catch (error) {
        console.error('데이터 로드 실패', error);
      }
    };
    fetchData();
  }, []);

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      (session.title || '').includes(searchTerm) || (session.counselorName || '').includes(searchTerm);

    if (!selectedDate) return matchesSearch;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return matchesSearch && session.date === dateStr;
  });

  const totalPages = Math.ceil(filteredSessions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentSessions = filteredSessions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
  };

  const handleOpenApplyModal = (session: CounselingSession) => {
    setSelectedSessionForModal(session);
    setIsApplyModalOpen(true);
  };

  const handleApplySuccess = (data: { date: string; time: string; counselor: string; note: string; type: string }) => {
    setResultData(data);
    setIsApplyModalOpen(false);
    setIsResultModalOpen(true);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDate, searchTerm]);

  return (
    <div className="h-dvh w-full flex flex-col relative overflow-hidden font-[Pretendard]">
      {/* ✅ 배경 fixed */}
      <div className="fixed inset-0 -z-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url(${mainBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
      </div>

      {/* ✅ 헤더 고정 */}
      <div className="z-50 shrink-0">
        <AppHeader />
      </div>

      {/* ✅ main만 스크롤 + 커스텀 스크롤바 */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar">
        {/* 기존 fixed 해상도 레이아웃 유지 */}
        <div className="min-h-full flex items-center justify-center pt-6 pb-8">
          <div className="w-[1240px] max-w-[1240px] px-4 animate-in fade-in-up duration-700">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8 pt-2">
              <div>
                <h1 className="text-3xl pl-6 md:text-4xl font-extrabold mb-1 text-[#03346C]">
                  집단 상담 신청
                </h1>
              </div>
            </div>
            <div className="h-[780px] flex gap-8">
              {/* Left Panel: Calendar */}
              <aside className="w-[360px] shrink-0 h-full">
                <div className="h-full p-8 rounded-[32px] bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] flex flex-col">
                  <div className="text-center mb-6">

                    <p className="text-[#5A8AB2] font-semibold text-[11px] tracking-wide">원하는 날짜를 선택해주세요</p>
                  </div>

                  <div className="flex-1 flex flex-col gap-6">
                    <div className="scale-[1.05] origin-top">
                      <ScheduleCalendar
                        selectedDate={selectedDate}
                        onDateSelect={setSelectedDate}
                        scheduledDates={scheduledDates}
                        className="w-full !bg-white/40 shadow-none border-none !p-6"
                      />
                    </div>

                    <div className="mt-auto p-5 bg-[#03346C]/5 rounded-3xl border border-[#03346C]/10 text-center backdrop-blur-sm">
                      <p className="text-sm text-[#03346C] font-black" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {selectedDate
                          ? format(selectedDate, 'yyyy. MM. dd (E)', { locale: ko })
                          : '모든 일정 보기'}
                      </p>
                      <p className="text-[10px] text-[#5A8AB2] mt-1 font-bold">
                        {selectedDate
                          ? `해당 일자에 ${filteredSessions.length}개의 상담이 있습니다.`
                          : '전체 상담 목록을 표시중입니다.'}
                      </p>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Right Panel: Sessions List */}
              <section className="flex-1 h-full min-w-0 flex flex-col">
                <div className="h-full bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[32px] px-8 py-6 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] flex flex-col overflow-hidden">
                  {/* Header & Search */}
                  <div className="flex items-center justify-between mb-4 border-b border-[#03346C]/5 pb-4 shrink-0">
                    <h2 className="text-xl font-black text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                      📋 개설된 상담 목록
                    </h2>
                    <div className="relative w-72">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A8AB2]" />
                      <input
                        type="text"
                        className="w-full pl-11 pr-4 py-2.5 bg-white/60 border border-white/40 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] transition-all placeholder-[#5A8AB2]/50"
                        placeholder="상담사 이름 또는 주제 검색"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Cards List */}
                  <div className="flex-1 flex flex-col gap-[10px] overflow-hidden">
                    {filteredSessions.length > 0 ? (
                      currentSessions.map((session) => {
                        const isFull = (session.currentParticipants || 0) >= session.limit;
                        const isClosed =
                          session.status === 'COMPLETED' || session.status === 'EXPIRED' || isFull;
                        const isApplied = appliedIds.has(session.counselingId);
                        const displayName = session.counselorProfile?.name || session.counselorName || '상담사';
                        const profileImg = session.counselorProfile?.url || session.counselorProfileImage;

                        return (
                          <div
                            key={session.counselingId}
                            className="bg-white/85 rounded-[30px] px-4 py-3 flex items-center gap-6 border border-white shadow-sm hover:shadow-md hover:bg-white transition-all h-[86px] shrink-0 group"
                          >
                            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0 bg-slate-50 group-hover:scale-105 transition-transform duration-300">
                              {profileImg ? (
                                <img src={profileImg} className="w-full h-full object-cover" alt={displayName} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-[#03346C] text-white font-bold">
                                  {displayName.charAt(0)}
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className={`text-[9px] font-black shrink-0 ${isClosed ? 'text-gray-400' : 'text-green-500'}`}>
                                  {isFull ? '● 모집마감' : '● 예약가능'}
                                </span>
                                <span className="text-[11px] font-bold text-[#5A8AB2] truncate" style={{ fontFamily: "'Jua', sans-serif" }}>
                                  {displayName} 상담사
                                </span>
                              </div>

                              <h3 className="text-[17px] font-extrabold text-[#011E4F] line-clamp-1 leading-tight" style={{ fontFamily: "'Jua', sans-serif" }}>
                                {session.title}
                              </h3>

                              <div className="flex items-center gap-3 mt-1 text-gray-500 font-bold text-[10px]">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 opacity-70 text-[#03346C]" /> {session.time}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5 opacity-70 text-[#03346C]" /> {session.currentParticipants}/{session.limit}명
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0">
                              <Button
                                onClick={() => handleOpenApplyModal(session)}
                                disabled={isClosed || isApplied}
                                className={`h-9 px-6 rounded-xl text-xs font-black transition-all shadow-sm
                                  ${isClosed || isApplied
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-[#03346C] text-white hover:bg-[#0455A8] hover:shadow-md hover:-translate-y-0.5'
                                  }`}
                                style={{ fontFamily: "'Jua', sans-serif" }}
                              >
                                {isApplied ? '신청완료' : isFull ? '마감' : '예약하기'}
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-[#5A8AB2]/40 font-bold py-20 animate-pulse">
                        <Calendar className="w-12 h-12 mb-3 opacity-20" />
                        <p style={{ fontFamily: "'Jua', sans-serif" }}>등록된 상담 일정이 없습니다.</p>
                      </div>
                    )}
                  </div>

                  {/* Pagination */}
                  <div className="flex justify-center items-center gap-8 pt-4 shrink-0 border-t border-[#03346C]/5">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 disabled:opacity-20 hover:scale-110 transition-transform text-[#03346C]"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-3">
                      <span className="text-[15px] font-black text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {currentPage}
                      </span>
                      <span className="text-[10px] font-bold text-[#5A8AB2] opacity-30">/</span>
                      <span className="text-[15px] font-black text-[#5A8AB2]/70" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {totalPages || 1}
                      </span>
                    </div>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2 disabled:opacity-20 hover:scale-110 transition-transform text-[#03346C]"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <ChatbotLauncher />

      <GroupApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        onSuccess={handleApplySuccess}
        session={selectedSessionForModal}
      />

      <ApplyResultModal
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        data={resultData}
      />
    </div>
  );
}
