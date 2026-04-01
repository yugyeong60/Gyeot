// YT_C_13 집단 상담 신청 페이지
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import AppHeader from '@/components/layout/AppHeader';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import { Button } from '@/components/ui/button';
import { ScheduleCalendar } from '@/components/common';
import mainBg from '@/assets/main-bg.jpg';
import { ChevronRight, Calendar as CalendarIcon, Info, MessageSquare } from 'lucide-react';
import { getGroupSessionDetail, applyGroupSession } from '@/counseling/api/counselingApi';
import type { CounselingSession } from '@/types/counselor';

export default function YouthGroupApplyPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const sessionId = searchParams.get('id');

    const [session, setSession] = useState<CounselingSession | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [preSessionNote, setPreSessionNote] = useState('');
    const [loading, setLoading] = useState(false);

    // 세션 데이터 불러오기
    useEffect(() => {
        const fetchSession = async () => {
            if (sessionId) {
                try {
                    const data = await getGroupSessionDetail(Number(sessionId));
                    if (data) {
                        setSession(data);
                        setSelectedDate(new Date(data.date));
                    }
                } catch (error) {
                    console.error("세션 정보를 가져오는 데 실패했습니다.", error);
                }
            }
        };
        fetchSession();
    }, [sessionId]);

    const handleSubmit = async () => {
        if (!session) return;

        try {
            setLoading(true);
            await applyGroupSession(session.counselingId, preSessionNote);

            // 신청 완료 페이지로 데이터 전달
            const params = new URLSearchParams({
                date: `${session.date} / ${session.time}`,
                counselor: session.counselorName || '',
                note: preSessionNote,
                type: '집단 상담',
            });
            navigate(`/youth/counseling/result?${params.toString()}`);

        } catch (error) {
            console.error('Failed to apply:', error);
            alert('상담 신청에 실패했습니다. 다시 시도해 주세요.');
        } finally {
            setLoading(false);
        }
    };

    if (!session) {
        return (
            <div className="min-h-screen w-full flex flex-col relative overflow-hidden font-[Pretendard]">
                <div className="fixed inset-0 z-0">
                    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${mainBg})` }} />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
                </div>
                <div className="relative z-10 flex flex-col min-h-screen font-[Pretendard]">
                    <AppHeader />
                    <main className="flex-1 flex items-center justify-center">
                        <div className="animate-pulse flex flex-col items-center">
                            <Info className="w-12 h-12 text-[#5A8AB2] mb-4 opacity-50" />
                            <p className="text-[#03346C] font-black text-xl" style={{ fontFamily: "'Jua', sans-serif" }}>정보를 불러오는 중입니다...</p>
                        </div>
                    </main>
                    <ChatbotLauncher />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex flex-col relative overflow-hidden font-[Pretendard]">
            {/* Background Image & Overlay matching other premium pages */}
            <div className="fixed inset-0 z-0">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                    style={{ backgroundImage: `url(${mainBg})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                <AppHeader />

                {/* Main content centered */}
                <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
                    <div className="w-full max-w-6xl space-y-8 animate-in fade-in-up duration-700">

                        {/* Title Section - Counselor style header layout */}
                        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#03346C] mb-1" style={{ fontFamily: "'Jua', sans-serif" }}>
                                    집단 상담 신청
                                </h1>
                                <p className="text-[#5A8AB2] font-semibold text-sm md:text-base">
                                    상담 정보를 확인하고, 필요한 내용을 작성해 신청을 완료하세요.
                                </p>
                            </div>
                        </div>

                        {/* Two-panel Grid Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">

                            {/* Left: Schedule Information */}
                            <div className="bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[32px] p-8 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] flex flex-col hover:bg-white/80 transition-all duration-300">
                                <h2 className="text-xl font-black text-[#03346C] mb-8 flex items-center gap-3" style={{ fontFamily: "'Jua', sans-serif" }}>
                                    <div className="p-2 bg-[#03346C]/5 rounded-xl">
                                        <CalendarIcon className="w-5 h-5 text-[#03346C]" />
                                    </div>
                                    상담 일정 확인
                                </h2>

                                <div className="flex-1 flex items-center justify-center">
                                    <div className="w-full scale-105 origin-center">
                                        <ScheduleCalendar
                                            selectedDate={selectedDate}
                                            onDateSelect={() => { }} // Read-only here
                                            scheduledDates={selectedDate ? [selectedDate] : []}
                                            className="!bg-white/40 shadow-none border-none !p-2"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 p-6 bg-[#03346C]/5 rounded-3xl border border-[#03346C]/10 text-center backdrop-blur-sm">
                                    <p className="text-[#5A8AB2] text-[10px] font-bold mb-1 uppercase tracking-widest">Selected Date & Time</p>
                                    <p className="text-lg text-[#03346C] font-black" style={{ fontFamily: "'Jua', sans-serif" }}>
                                        {format(new Date(session.date), 'yyyy. MM. dd (E)', { locale: ko })} <span className="mx-2 opacity-30">|</span> {session.time}
                                    </p>
                                </div>
                            </div>

                            {/* Right: Application Form */}
                            <div className="bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[32px] p-8 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] space-y-6 flex flex-col justify-between hover:bg-white/80 transition-all duration-300">
                                <h2 className="text-xl font-black text-[#03346C] mb-2 flex items-center gap-3" style={{ fontFamily: "'Jua', sans-serif" }}>
                                    <div className="p-2 bg-[#03346C]/5 rounded-xl">
                                        <MessageSquare className="w-5 h-5 text-[#03346C]" />
                                    </div>
                                    상담 상세 정보
                                </h2>

                                <div className="space-y-5">
                                    {/* Counselor */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">상담사</label>
                                        <div className="w-full bg-white/60 border border-white/40 rounded-2xl px-5 py-4 text-[#03346C] font-black text-lg shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            {session.counselorName} 상담사
                                        </div>
                                    </div>

                                    {/* Title */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">상담 주제 / 제목</label>
                                        <div className="w-full bg-white/60 border border-white/40 rounded-2xl px-5 py-4 text-[#011E4F] font-black text-lg shadow-sm line-clamp-1" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            {session.title}
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-[#5A8AB2] mb-2 ml-1 uppercase tracking-wide">
                                            상담 전 전달하고 싶은 내용
                                            <span className="text-[#5A8AB2]/50 font-bold ml-2 text-[10px]">(Optional)</span>
                                        </label>
                                        <textarea
                                            value={preSessionNote}
                                            onChange={(e) => setPreSessionNote(e.target.value)}
                                            placeholder="상담사에게 미리 전달하고 싶은 내용이 있다면 자유롭게 작성해 주세요."
                                            className="w-full bg-white/60 border border-white/40 rounded-2xl px-5 py-4 text-[#03346C] placeholder-[#5A8AB2]/40 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all shadow-inner font-medium text-sm leading-relaxed overflow-y-auto"
                                        />
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="pt-4">
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className="w-full h-16 bg-[#03346C] text-white hover:bg-[#0455A8] rounded-2xl text-xl font-black shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] transition-all duration-300 flex items-center justify-center gap-2 group"
                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                    >
                                        {loading ? '예약 처리 중...' : (
                                            <>
                                                지금 바로 예약하기
                                                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                <ChatbotLauncher />
            </div>
        </div>
    );
}
