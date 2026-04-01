import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppHeader from '@/components/layout/AppHeader';
import OtherResultDetailModal, { type OtherResultDetail } from '@/mypage/youth/components/OtherResultDetailModal';
import mainBg from '@/assets/main-bg.jpg';
import {
  useYouthInfo,
  useYouthCounselings,
  useYouthCompletedCounselings,
  useUpdateYouthInfo,
} from '@/features/youth/hooks/useYouthData';
import type { WorriedCategory, MyCounselingResponse } from '@/features/youth/api/youthApi';
import { getHtpTestResults } from '@/htp/api/htpApi';
import { useAuthStore } from '@/features/auth/store/authStore';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import SessionCard from '@/components/common/SessionCard';
import FeedbackModal from '@/mypage/youth/components/FeedbackModal';
import { useNavigate } from 'react-router-dom';

// 고민 카테고리 옵션
const worryCategories: { label: string; value: WorriedCategory }[] = [
  { label: '가족', value: 'FAMILY' },
  { label: '비행', value: 'DELINQUENCY' },
  { label: '학교적응', value: 'SCHOOL_ADAPTATION' },
  { label: '진로', value: 'CAREER' },
  { label: '성', value: 'SEXUALITY' },
  { label: '성격', value: 'PERSONALITY' },
  { label: '대인관계', value: 'INTERPERSONAL' },
  { label: '정신건강', value: 'MENTAL_HEALTH' },
  { label: '생활습관', value: 'LIFESTYLE' },
  { label: '인터넷사용', value: 'INTERNET_USAGE' },
  { label: '근로', value: 'LABOR' },
  { label: '기타', value: 'OTHERS' },
];

export default function YouthMyPage() {
  const navigate = useNavigate();

  // 백엔드 API 데이터 조회
  const { data: youthInfo } = useYouthInfo();
  const { data: counselings } = useYouthCounselings();
  const { data: completedCounselings } = useYouthCompletedCounselings();
  const updateYouthInfoMutation = useUpdateYouthInfo();

  // HTP 검사 결과 상태
  const [htpResults, setHtpResults] = useState<OtherResultDetail[]>([]);

  useEffect(() => {
    const fetchHtpResults = async () => {
      try {
        const data = await getHtpTestResults();
        const mappedResults: OtherResultDetail[] = data.map((item: any) => {
          const dateStr = item.createdAt ? item.createdAt.split('T')[0] : '날짜 없음';
          return {
            id: item.drawingTestId,
            date: dateStr,
            type: '그림 심리 검사',
            summary: `${dateStr} 그림심리검사 결과입니다.`,
          };
        });

        // 날짜 파싱 실패(예: '날짜 없음') 방어
        const sorted = mappedResults.sort((a, b) => {
          const ta = isNaN(new Date(a.date).getTime()) ? 0 : new Date(a.date).getTime();
          const tb = isNaN(new Date(b.date).getTime()) ? 0 : new Date(b.date).getTime();
          return tb - ta;
        });

        setHtpResults(sorted.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch HTP results:', error);
      }
    };

    fetchHtpResults();
  }, []);

  const [scheduleIndex, setScheduleIndex] = useState(0);
  const visibleSchedules = 3;

  // 예정된 상담 (WAITING, APPROVED, REJECTED)
  const upcomingCounselings = (counselings ?? [])
    .filter((c: MyCounselingResponse) => ['WAITING', 'APPROVED', 'REJECTED'].includes(c.userCounselingStatus))
    .sort(
      (a: MyCounselingResponse, b: MyCounselingResponse) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

  // 완료된 화상 상담 내역 (최신순 3개)
  const sessionResults = (completedCounselings ?? [])
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((c: MyCounselingResponse) => ({
      id: c.counselingId,
      date: c.date,
      type: c.type === 'INDIVIDUAL' ? '개인' : '집단',
      counselor: c.counselorNickname || '상담사',
      content: c.description || '상담 내용이 없습니다.',
    }))
    .slice(0, 3);

  // 프로필 수정 관련 상태
  const [isFlipped, setIsFlipped] = useState(false);
  const [editNickname, setEditNickname] = useState('');
  const [editBirth, setEditBirth] = useState('');
  const [editGender, setEditGender] = useState<'MAN' | 'WOMAN'>('MAN');
  const [editCategory, setEditCategory] = useState<WorriedCategory | ''>('');

  // 그림 검사 결과 상세 모달 상태
  const [isOtherResultModalOpen, setIsOtherResultModalOpen] = useState(false);
  const [selectedOtherResult, setSelectedOtherResult] = useState<OtherResultDetail | null>(null);

  // 입장 확인 모달 상태
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [selectedSessionForEntry, setSelectedSessionForEntry] = useState<MyCounselingResponse | null>(null);

  // 소감문 모달 상태
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [selectedFeedbackSession, setSelectedFeedbackSession] = useState<any>(null);

  const { user } = useAuthStore();

  // API 데이터로 편집 상태 초기화
  useEffect(() => {
    if (youthInfo) {
      setEditNickname(youthInfo.nickname || '');
      setEditBirth(youthInfo.birth ? youthInfo.birth.substring(0, 10) : '');
      setEditGender(((youthInfo.gender as 'MAN' | 'WOMAN') || 'MAN'));
      setEditCategory(youthInfo.category || '');
    }
  }, [youthInfo]);

  // upcomingCounselings 길이가 줄어들 때 인덱스가 범위를 벗어나는 것 방지
  useEffect(() => {
    const maxIndex = Math.max(0, upcomingCounselings.length - visibleSchedules);
    if (scheduleIndex > maxIndex) setScheduleIndex(maxIndex);
  }, [upcomingCounselings.length, scheduleIndex]);

  const handlePrev = () => {
    setScheduleIndex(Math.max(0, scheduleIndex - 1));
  };

  const handleNext = () => {
    setScheduleIndex(Math.min(Math.max(0, upcomingCounselings.length - visibleSchedules), scheduleIndex + 1));
  };

  const handleEditClick = () => {
    if (youthInfo) {
      setEditNickname(youthInfo.nickname || '');
      setEditBirth(youthInfo.birth ? youthInfo.birth.substring(0, 10) : '');
      setEditGender(((youthInfo.gender as 'MAN' | 'WOMAN') || 'MAN'));
      setEditCategory(youthInfo.category || '');
    }
    setIsFlipped(true);
  };

  const handleCancel = () => {
    setIsFlipped(false);
  };

  const handleSave = async () => {
    if (!youthInfo) {
      alert('프로필 정보를 불러오지 못했습니다.');
      return;
    }

    if (!editNickname || editNickname.trim().length === 0) {
      alert('닉네임을 입력해주세요.');
      return;
    }
    if (editNickname.trim().length < 2) {
      alert('닉네임은 2글자 이상이어야 합니다.');
      return;
    }
    if (editNickname.trim().length > 10) {
      alert('닉네임은 10글자 이내여야 합니다.');
      return;
    }

    if (!editCategory) {
      alert('고민 카테고리를 선택해주세요.');
      return;
    }

    const requestData = {
      nickname: editNickname,
      birth: editBirth,
      gender: editGender,
      category: editCategory,
      avatarId: 1,
    };

    try {
      await updateYouthInfoMutation.mutateAsync(requestData);
      setIsFlipped(false);
    } catch (error: unknown) {
      console.error('[YouthMyPage] 프로필 수정 실패:', error);
      alert('프로필 수정에 실패했습니다.');
    }
  };

  const handleEntryClick = (session: MyCounselingResponse) => {
    setSelectedSessionForEntry(session);
    setIsEntryModalOpen(true);
  };

  const handleEntryConfirm = () => {
    if (selectedSessionForEntry) {
      const counselingTitle =
        selectedSessionForEntry.type === 'INDIVIDUAL'
          ? `${selectedSessionForEntry.counselorNickname} 상담사님과 개인 상담`
          : selectedSessionForEntry.title;

      navigate('/consultation', {
        state: {
          userName: user?.name || youthInfo?.nickname || '친구',
          counselingTitle,
          roomId: selectedSessionForEntry.counselingId,
        },
      });
    }
    setIsEntryModalOpen(false);
  };

  const handleFeedbackOpen = (session: any) => {
    setSelectedFeedbackSession(session);
    setIsFeedbackModalOpen(true);
  };

  const handleSaveFeedback = (_sessionId: number, _feedback: string) => {
    // API handles saving now
  };

  return (
    // ✅ Header 고정 + main만 스크롤 + 가로 스크롤 방지
    // ✅ 핵심: overflow-hidden(바깥) + main에 overflow-y-auto + custom-scrollbar
    <div className="h-dvh w-full flex flex-col relative overflow-hidden">
      {/* Background fixed */}
      <div className="fixed inset-0 -z-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url(${mainBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
      </div>

      {/* Header */}
      <div className="z-50 shrink-0">
        <AppHeader />
      </div>

      {/* ✅ main only scroll + custom scrollbar */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar">
        {/* ✅ Footer를 항상 바닥으로 보내는 래퍼 (필요 시) */}
        <div className="min-h-full w-full flex flex-col">
          {/* Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full flex-1 flex flex-col overflow-x-hidden">
            {/* 상단: 프로필 카드 + 예정된 상담 */}
            <div className="flex flex-col lg:flex-row gap-4 mb-4 max-h-[20rem]">
              {/* 마이 프로필 카드 - 플립 카드 */}
              <div className="flip-card w-full lg:w-72 h-[20rem] flex-shrink-0 perspective-1000">
                <div
                  className={`flip-card-inner relative w-full h-full transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''
                    }`}
                >
                  {/* 앞면 - 프로필 보기 */}
                  <div className="flip-card-front absolute w-full h-full backface-hidden bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-6 flex flex-col items-center justify-center">
                    <p className="text-[#03346C] font-extrabold text-2xl mb-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                      {youthInfo?.nickname ?? '사용자'}
                    </p>
                    <p className="text-[#5A8AB2] text-sm font-medium mb-6 bg-white/40 px-3 py-1 rounded-full">
                      {worryCategories.find((c) => c.value === youthInfo?.category)?.label || '고민 카테고리 미설정'}
                    </p>
                    <Button
                      variant="outline"
                      className="rounded-full border-[#5A8AB2] text-[#5A8AB2] hover:bg-[#5A8AB2] hover:text-white transition-all shadow-sm"
                      onClick={handleEditClick}
                    >
                      프로필 수정
                    </Button>
                  </div>

                  {/* 뒷면 - 프로필 수정 */}
                  <div className="flip-card-back absolute w-full h-full backface-hidden rotate-y-180 bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 flex flex-col">
                    <h3 className="text-[#03346C] font-bold text-base mb-2 text-center" style={{ fontFamily: "'Jua', sans-serif" }}>
                      프로필 수정
                    </h3>

                    {/* ✅ 카드 내부 스크롤도 동일하게 custom-scrollbar 적용 */}
                    <div className="space-y-3 flex-1 min-h-0 overflow-y-auto custom-scrollbar px-1">
                      <div>
                        <label className="block text-xs font-bold text-[#011E4F] mb-1 ml-1">닉네임</label>
                        <input
                          type="text"
                          value={editNickname}
                          onChange={(e) => setEditNickname(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white/60 border border-white/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] text-[#03346C] placeholder-[#5A8AB2]/50"
                          placeholder="닉네임"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#011E4F] mb-1 ml-1">생년월일</label>
                        <input
                          type="date"
                          value={editBirth}
                          onChange={(e) => setEditBirth(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white/60 border border-white/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] text-[#03346C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#011E4F] mb-1 ml-1">성별</label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditGender('MAN')}
                            className={`flex-1 py-1.5 text-xs rounded-xl font-bold transition-all border ${editGender === 'MAN'
                                ? 'bg-[#03346C] text-white border-[#03346C]'
                                : 'bg-white/60 text-gray-500 border-white/40 hover:bg-white'
                              }`}
                          >
                            남성
                          </button>
                          <button
                            onClick={() => setEditGender('WOMAN')}
                            className={`flex-1 py-1.5 text-xs rounded-xl font-bold transition-all border ${editGender === 'WOMAN'
                                ? 'bg-pink-500 text-white border-pink-500'
                                : 'bg-white/60 text-gray-500 border-white/40 hover:bg-white'
                              }`}
                          >
                            여성
                          </button>
                        </div>
                      </div>

                      <div className="pb-1">
                        <label className="block text-xs font-bold text-[#011E4F] mb-1 ml-1">고민 카테고리</label>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as WorriedCategory | '')}
                          className="w-full px-3 py-1.5 bg-white/60 border border-white/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] text-[#03346C]"
                        >
                          <option value="">선택하세요</option>
                          {worryCategories.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end gap-2 pt-2 border-t border-white/50">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-[#5A8AB2] hover:bg-[#5A8AB2]/10 h-8"
                        onClick={handleCancel}
                      >
                        취소
                      </Button>
                      <Button
                        size="sm"
                        className="text-xs bg-[#03346C] hover:bg-[#0455A8] text-white rounded-full px-4 shadow-md h-8"
                        onClick={handleSave}
                      >
                        저장
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 예정된 상담 리스트 */}
              <div className="flex-1 flex flex-col bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 relative overflow-hidden h-[20rem]">
                <div className="flex items-center justify-between mb-3 z-10 relative">
                  <h3 className="text-lg font-extrabold text-[#03346C] flex items-center gap-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                    📅 예정된 상담
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={handlePrev}
                      disabled={scheduleIndex === 0}
                      className="p-2 rounded-full bg-white/50 hover:bg-white/80 disabled:opacity-30 disabled:hover:bg-white/50 transition-colors text-[#03346C] shadow-sm"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={handleNext}
                      disabled={
                        upcomingCounselings.length <= visibleSchedules ||
                        scheduleIndex >= upcomingCounselings.length - visibleSchedules
                      }
                      className="p-2 rounded-full bg-white/50 hover:bg-white/80 disabled:opacity-30 disabled:hover:bg-white/50 transition-colors text-[#03346C] shadow-sm"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex gap-3 overflow-hidden z-10 relative min-h-[160px]">
                  {upcomingCounselings.length === 0 ? (
                    <div className="w-full flex flex-col items-center justify-center text-center opacity-70">
                      <div className="w-16 h-16 bg-white/40 rounded-full flex items-center justify-center mb-4">
                        <span className="text-3xl">📭</span>
                      </div>
                      <p className="text-[#03346C] font-semibold text-lg">예정된 상담이 없습니다</p>
                      <p className="text-[#5A8AB2] text-sm mt-1">새로운 상담을 예약해보세요!</p>
                    </div>
                  ) : (
                    <>
                      {upcomingCounselings
                        .slice(scheduleIndex, scheduleIndex + visibleSchedules)
                        .map((schedule: MyCounselingResponse) => {
                          const categoryLabel =
                            worryCategories.find((c) => c.value === schedule.category)?.label || schedule.category;

                          return (
                            <div key={schedule.counselingId} className="flex-1 min-w-[240px] max-w-[300px]">
                              <SessionCard
                                session={{
                                  id: schedule.counselingId,
                                  type: schedule.type,
                                  title: schedule.type === 'GROUP' ? schedule.title || '집단 상담' : categoryLabel,
                                  partnerName: schedule.counselorNickname,
                                  date: schedule.date,
                                  time: schedule.time,
                                  startTime: schedule.time,
                                  status: schedule.status,
                                  category: schedule.category,
                                }}
                                onEntryClick={() => handleEntryClick(schedule)}
                                isActive={true}
                                className="h-full hover:-translate-y-1.5 transition-all duration-500 hover:shadow-xl"
                              />
                            </div>
                          );
                        })}

                      {Array.from({
                        length: Math.max(0, visibleSchedules - upcomingCounselings.slice(scheduleIndex).length),
                      }).map((_, i) => (
                        <div
                          key={`empty-${i}`}
                          className="flex-1 min-w-[200px] opacity-30 bg-white/10 rounded-2xl border-2 border-dashed border-white/30"
                        />
                      ))}
                    </>
                  )}
                </div>

                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
              </div>
            </div>

            {/* 하단: 화상 상담 내역 + 그림 검사 결과 */}
            <div className="grid md:grid-cols-2 gap-4 flex-1 min-h-0">
              {/* 화상 상담 내역 */}
              <div className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 hover:shadow-[0_25px_60px_0_rgba(31,38,135,0.2)] transition-all flex flex-col overflow-hidden">
                <div className="flex items-center justify-between mb-4 flex-shrink-0">
                  <h3 className="text-lg font-extrabold text-[#03346C] flex items-center gap-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                    💬 지난 상담 내역
                  </h3>
                  <button
                    onClick={() => navigate('/youth/mypage/session-results')}
                    className="p-1.5 rounded-full bg-white/50 hover:bg-[#5A8AB2] hover:text-white transition-all text-[#5A8AB2] shadow-sm"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {/* ✅ 리스트가 길어질 수 있으니 컨테이너 스크롤 허용 + custom-scrollbar */}
                <div className="space-y-3 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
                  {sessionResults.length > 0 ? (
                    sessionResults.map((result: any) => (
                      <div
                        key={result.id}
                        onClick={() => handleFeedbackOpen(result)}
                        className="px-5 py-4 bg-white/70 backdrop-blur-xl border border-white hover:bg-white hover:shadow-lg rounded-[24px] flex items-center justify-between transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${result.type === '개인' ? 'from-[#03346C] to-[#5A8AB2]' : 'from-[#5A8AB2] to-[#B2C8DF]'
                              } flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300 text-lg`}
                          >
                            {result.type === '개인' ? '💬' : '👥'}
                          </div>
                          <div>
                            <p className="font-bold text-[#011E4F]" style={{ fontFamily: "'Jua', sans-serif" }}>
                              {result.date} {result.counselor} 상담사
                            </p>
                          </div>
                        </div>
                        <Button
                          className="h-9 px-4 text-xs font-bold rounded-xl bg-[#03346C] text-white hover:bg-[#0455A8] transition-all shadow-sm"
                          style={{ fontFamily: "'Jua', sans-serif" }}
                        >
                          소감문 확인/작성
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="h-32 flex items-center justify-center text-[#5A8AB2] bg-white/20 rounded-2xl border border-dashed border-[#5A8AB2]/30">
                      지난 상담 내역이 없습니다.
                    </div>
                  )}
                </div>
              </div>

              {/* 그림 검사 결과 내역 */}
              <div className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-5 hover:shadow-[0_25px_60px_0_rgba(31,38,135,0.2)] transition-all flex flex-col overflow-hidden">
                <div className="flex items-center justify-between mb-4 flex-shrink-0">
                  <h3 className="text-lg font-extrabold text-[#03346C] flex items-center gap-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                    🎨 그림 심리 검사
                  </h3>
                  <button
                    onClick={() => navigate('/youth/mypage/other-results')}
                    className="p-1.5 rounded-full bg-white/50 hover:bg-[#5A8AB2] hover:text-white transition-all text-[#5A8AB2] shadow-sm"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                <div className="space-y-2 flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
                  {htpResults.length > 0 ? (
                    htpResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => {
                          setSelectedOtherResult(result);
                          setIsOtherResultModalOpen(true);
                        }}
                        className="w-full text-left px-5 py-4 bg-white/70 backdrop-blur-xl border border-white hover:bg-white hover:shadow-lg rounded-[24px] flex items-center justify-between transition-all group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#03346C] to-[#5A8AB2] flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300">
                            🎨
                          </div>
                          <div>
                            <p className="font-bold text-[#011E4F]" style={{ fontFamily: "'Jua', sans-serif" }}>
                              {result.summary}
                            </p>
                          </div>
                        </div>
                        <Button
                          className="h-9 px-4 text-xs font-bold rounded-xl bg-[#03346C] text-white hover:bg-[#0455A8] transition-all shadow-sm"
                          style={{ fontFamily: "'Jua', sans-serif" }}
                        >
                          결과보기
                        </Button>
                      </button>
                    ))
                  ) : (
                    <div className="h-32 flex items-center justify-center text-[#5A8AB2] bg-white/20 rounded-2xl border border-dashed border-[#5A8AB2]/30">
                      아직 진행한 검사가 없습니다.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 모달들은 스크롤 컨테이너 밖에 */}
      <OtherResultDetailModal
        isOpen={isOtherResultModalOpen}
        onClose={() => setIsOtherResultModalOpen(false)}
        result={selectedOtherResult}
      />

      <ConfirmModal
        isOpen={isEntryModalOpen}
        onClose={() => setIsEntryModalOpen(false)}
        onConfirm={handleEntryConfirm}
        title="상담 입장"
        description="상담 방으로 입장하시겠습니까?"
        confirmText="입장하기"
        cancelText="취소"
      />

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        session={selectedFeedbackSession}
        onSave={handleSaveFeedback}
      />
    </div>
  );
}
