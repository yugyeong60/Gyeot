import { useState, useEffect } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import { Button } from '@/components/ui/button';
import { ScheduleCalendar } from '@/components/common';
import { format } from 'date-fns';
import { getCounselorList, type CounselorInfoResponse } from '@/features/counselor/api/counselorApi';
import {
  getAvailableIndividualCounselings,
  applyIndividualCounseling,
  getMyCounselingHistory,
  type IndividualSpot,
} from '@/counseling/api/counselingApi';
import mainBg from '@/assets/main-bg.jpg';
import ApplyResultModal from '@/counseling/components/ApplyResultModal';

// 고민 카테고리
const CATEGORIES = [
  { value: 'academic', label: '진로' },
  { value: 'relationship', label: '대인관계' },
  { value: 'family', label: '가족' },
  { value: 'emotion', label: '정서/심리' },
  { value: 'personality', label: '성격' },
  { value: 'school', label: '학교생활' },
  { value: 'addiction', label: '중독' },
  { value: 'internet', label: '인터넷 사용' },
  { value: 'sexuality', label: '성' },
  { value: 'delinquency', label: '비행' },
  { value: 'labor', label: '근로' },
  { value: 'other', label: '기타' },
];

// 고정 타임 슬롯
const FIXED_TIME_SLOTS = ['09:00', '11:00', '14:00', '16:00'];

export default function YouthPrivateApplyPage() {
  const [counselors, setCounselors] = useState<CounselorInfoResponse[]>([]);
  const [availableSpots, setAvailableSpots] = useState<IndividualSpot[]>([]);
  const [appliedIds, setAppliedIds] = useState<Set<number>>(new Set());

  // Selection States
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedCounselorId, setSelectedCounselorId] = useState<string>('');
  const [selectedSpotId, setSelectedSpotId] = useState<string>(''); // counselingId
  const [selectedCategory, setSelectedCategory] = useState<string>('other');
  const [preSessionNote, setPreSessionNote] = useState('');

  const [loading, setLoading] = useState(false);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [resultData, setResultData] = useState<{
    date: string;
    time: string;
    counselor: string;
    note: string;
    type: string;
  } | null>(null);

  // 1. Fetch Counselors & History on Mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [counselorData, historyData] = await Promise.all([getCounselorList(), getMyCounselingHistory()]);
        setCounselors(counselorData);

        // Track applied sessions
        const myIds = new Set(historyData.map((h) => h.counselingId));
        setAppliedIds(myIds);
      } catch (err) {
        console.error('Failed to load initial data', err);
      }
    };
    fetchInitialData();
  }, []);

  // 2. Fetch Available Slots when Counselor & Date are selected
  useEffect(() => {
    setAvailableSpots([]);
    setSelectedSpotId(''); // Reset time selection

    if (selectedCounselorId && selectedDate) {
      const fetchSlots = async () => {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const slots = await getAvailableIndividualCounselings(Number(selectedCounselorId), dateStr);
        setAvailableSpots(slots);
      };
      fetchSlots();
    }
  }, [selectedCounselorId, selectedDate]);

  const handleSubmit = async () => {
    if (!selectedDate || !selectedSpotId || !selectedCounselorId) {
      alert('모든 항목을 선택해주세요.');
      return;
    }

    try {
      setLoading(true);
      const counselorName = counselors.find((c) => c.counselorId === Number(selectedCounselorId))?.name || '상담사';

      // Find the spot object based on ID to get the time for display
      const selectedSpot = availableSpots.find((s) => s.counselingId === Number(selectedSpotId));
      const timeStr = selectedSpot ? selectedSpot.startTime : '00:00';

      // API Call
      await applyIndividualCounseling(Number(selectedSpotId), selectedCategory, preSessionNote);

      // Instead of navigating, open the modal
      setResultData({
        date: format(selectedDate, 'yyyy. MM. dd'),
        time: timeStr.substring(0, 5),
        counselor: counselorName,
        note: preSessionNote,
        type: '개인 상담',
      });
      setIsResultModalOpen(true);
    } catch (error) {
      console.error('Application failed:', error);
      alert('상담 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 날짜 포맷팅
  const formatDate = (date: Date | undefined) => {
    if (!date) return '';
    return date.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="h-dvh w-full flex flex-col relative overflow-hidden">
      {/* 배경 (fixed로 통일) */}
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

      {/* ✅ main만 스크롤 + 커스텀 스크롤바 */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar px-4 sm:px-6 lg:px-8 py-4">
        {/* 기존처럼 “세로 가운데 정렬” 유지 (짧으면 가운데, 길면 자연스럽게 스크롤) */}
        <div className="min-h-full flex items-center justify-center w-full">
          <div className="w-full max-w-7xl mx-auto">
            <div className="w-full space-y-4 lg:space-y-6 animate-fade-in-up">
              {/* Title Section */}
              <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8 pt-2">
                <div>
                  <h1 className="text-3xl pl-6 md:text-4xl font-extrabold mb-1 text-[#03346C]">
                    개인 상담 신청
                  </h1>
                </div>
              </div>

              {/* 메인 컨텐츠 - 2열 레이아웃 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                {/* 왼쪽 - 캘린더 */}
                <div className="bg-white/75 backdrop-blur-2xl shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 lg:p-6 flex flex-col">
                  <h2
                    className="text-lg lg:text-xl font-black text-[#03346C] mb-3 lg:mb-4 text-center flex items-center justify-center gap-2"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                  >
                    📅 상담 일정 선택
                  </h2>
                  <div className="flex-1 flex items-center justify-center">
                    <ScheduleCalendar
                      selectedDate={selectedDate}
                      onDateSelect={setSelectedDate}
                      scheduledDates={[]}
                      className="w-full !bg-white/40 shadow-none border-none !p-6"
                    />
                  </div>
                </div>

                {/* 오른쪽 - 상담 정보 폼 */}
                <div className="bg-white/75 backdrop-blur-2xl shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 lg:p-6 space-y-3 lg:space-y-4 flex flex-col justify-between">
                  <h2
                    className="text-lg lg:text-xl font-black text-[#03346C] mb-1 text-center flex items-center justify-center gap-2"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                  >
                    📝 상담 정보 입력
                  </h2>

                  <div className="space-y-4">
                    {/* 상담사 선택 */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#011E4F] ml-1">
                        상담사 선택
                      </label>
                      <select
                        value={selectedCounselorId}
                        onChange={(e) => setSelectedCounselorId(e.target.value)}
                        className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-[#03346C] font-medium focus:outline-none focus:ring-2 focus:ring-[#5A8AB2]"
                        aria-label="상담사 선택"
                      >
                        <option value="">상담사를 선택하세요</option>
                        {counselors.map((counselor) => (
                          <option key={counselor.counselorId} value={counselor.counselorId}>
                            {counselor.nickname}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* 상담 제목 - 읽기 전용 */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#011E4F] ml-1">상담 제목</label>
                      <div className="w-full bg-[#E3F2FD]/50 border border-[#BBDEFB] rounded-xl px-4 py-3 text-[#03346C] font-bold shadow-sm">
                        개인 상담 (1:1 화상)
                      </div>
                    </div>

                    {/* 선택 일자 / 시간 */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#011E4F] ml-1">선택 일자 / 시간</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formatDate(selectedDate)}
                          readOnly
                          placeholder="날짜 미선택"
                          className="flex-1 bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-[#03346C] placeholder-[#5A8AB2]/50 font-medium focus:outline-none focus:ring-2 focus:ring-[#5A8AB2]"
                          aria-label="선택 일자"
                        />
                        <select
                          value={selectedSpotId}
                          onChange={(e) => setSelectedSpotId(e.target.value)}
                          disabled={!selectedDate || !selectedCounselorId}
                          className="flex-1 bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-[#03346C] font-medium focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] disabled:opacity-50"
                          aria-label="시간 선택"
                        >
                          <option value="">
                            {!selectedDate || !selectedCounselorId ? '상담사/날짜 선택' : '시간 선택'}
                          </option>

                          {FIXED_TIME_SLOTS.map((time) => {
                            const spot = availableSpots.find((s) => s.startTime.startsWith(time));
                            const isReady = spot && spot.status === 'READY';
                            const isApplied = spot && appliedIds.has(spot.counselingId);

                            let label = `${time}`;
                            if (isApplied) label += ' (신청완료)';
                            else if (isReady) label += ' (가능)';
                            else label += ' (마감)';

                            return (
                              <option
                                key={time}
                                value={spot ? spot.counselingId : ''}
                                disabled={!isReady || Boolean(isApplied)}
                                className={isApplied ? 'text-gray-400' : ''}
                              >
                                {label}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    {/* 고민 유형 선택 */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#011E4F] ml-1">고민 유형</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-[#03346C] font-medium focus:outline-none focus:ring-2 focus:ring-[#5A8AB2]"
                        aria-label="고민 유형 선택"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* 상담 전 상담 내용 작성 */}
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#011E4F] ml-1">상담 전 전달하고 싶은 내용</label>
                      <textarea
                        value={preSessionNote}
                        onChange={(e) => setPreSessionNote(e.target.value)}
                        placeholder="고민이나 상담 받고 싶은 내용을 자유롭게 작성해주세요..."
                        className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-2 text-[#03346C] placeholder-[#5A8AB2]/40 font-medium h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] overflow-y-auto"
                        aria-label="상담 전 상담 내용 작성"
                      />
                    </div>
                  </div>

                  {/* 예약하기 버튼 */}
                  <div className="pt-1">
                    <Button
                      onClick={handleSubmit}
                      disabled={!selectedDate || !selectedSpotId || !selectedCounselorId || loading}
                      className={`
                        w-full py-4 lg:py-5 rounded-2xl text-lg lg:text-xl font-black shadow-lg transition-all duration-300
                        ${!selectedDate || !selectedSpotId || !selectedCounselorId || loading
                          ? 'bg-gray-300 cursor-not-allowed opacity-50 text-gray-400 shadow-none'
                          : 'bg-[#03346C] text-white hover:bg-[#0455A8] shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] hover:-translate-y-1'
                        }
                      `}
                      style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                      {loading ? '처리 중...' : '상담 예약하기'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ChatbotLauncher />

      <ApplyResultModal
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        data={resultData}
      />
    </div>
  );
}
