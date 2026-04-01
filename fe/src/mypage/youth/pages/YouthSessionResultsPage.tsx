import { useState } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import FeedbackModal from '@/mypage/youth/components/FeedbackModal';
import { useYouthCompletedCounselings } from '@/features/youth/hooks/useYouthData';
import type { MyCounselingResponse } from '@/features/youth/api/youthApi';
import mainBg from '@/assets/main-bg.jpg';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import { Calendar, User, MessageSquare, FileText, ChevronDown } from 'lucide-react';

interface SessionResult {
    id: number;
    date: string;
    counselor: string;
    type: string;
    content: string;
}

export default function YouthSessionResultsPage() {
    const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');

    // 모달 상태
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSession, setSelectedSession] = useState<SessionResult | null>(null);

    // 백엔드 API 데이터 조회
    const { data: completedCounselings } = useYouthCompletedCounselings();

    // 데이터 매핑 및 정렬
    const sortedResults = (completedCounselings ?? [])
        .map((c: MyCounselingResponse) => ({
            id: c.counselingId,
            date: c.date,
            counselor: c.counselorNickname || '상담사',
            type: c.type === 'INDIVIDUAL' ? '개인' : '집단',
            content: c.description || '상담 내용이 없습니다.',
        }))
        .sort((a, b) => {
            if (sortOrder === 'latest') {
                return new Date(b.date).getTime() - new Date(a.date).getTime();
            }
            return new Date(a.date).getTime() - new Date(b.date).getTime();
        });

    const handleOpenModal = (session: SessionResult) => {
        setSelectedSession(session);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})` }}
            />

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />

            <div className="relative flex flex-col min-h-screen z-10 w-full">
                <AppHeader />

                <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
                    {/* 헤더 영역 */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
                        <div>
                            <h1 className="text-3xl font-extrabold text-[#03346C] mb-2 drop-shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                화상 상담 내역
                            </h1>
                            <p className="text-[#5A8AB2] font-medium">
                                지난 상담 기록과 소감문을 관리할 수 있습니다
                            </p>
                        </div>
                        <button
                            onClick={() => setSortOrder(sortOrder === 'latest' ? 'oldest' : 'latest')}
                            className="flex items-center gap-2 px-4 py-2 bg-white/75 backdrop-blur-md border border-white/80 rounded-2xl text-[#03346C] font-bold hover:bg-white transition-all shadow-sm text-sm"
                        >
                            {sortOrder === 'latest' ? '최신 순으로' : '오래된 순으로'} <ChevronDown className="w-4 h-4" />
                        </button>
                    </div>

                    {/* 상담 내역 리스트 */}
                    <div className="space-y-6">
                        {sortedResults.length > 0 ? (
                            sortedResults.map((result) => (
                                <div
                                    key={result.id}
                                    onClick={() => handleOpenModal(result)}
                                    className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-6 md:p-8 hover:shadow-[0_25px_60px_0_rgba(31,38,135,0.25)] transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
                                >
                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* 왼쪽 정보 영역 */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex flex-wrap gap-3 items-center">
                                                <span className={`px-3 py-1 rounded-xl text-xs font-black border ${result.type === '개인' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                                                    {result.type} 상담
                                                </span>
                                                <div className="flex items-center text-sm text-[#5A8AB2] font-bold">
                                                    <Calendar className="w-4 h-4 mr-1.5" />
                                                    {result.date}
                                                </div>
                                                <div className="flex items-center text-sm text-[#5A8AB2] font-bold">
                                                    <User className="w-4 h-4 mr-1.5" />
                                                    {result.counselor}
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3 bg-white/50 p-4 rounded-2xl border border-white/60">
                                                <MessageSquare className="w-5 h-5 text-[#03346C] mt-1 flex-shrink-0" />
                                                <p className="text-[#011E4F] leading-relaxed font-medium break-keep">
                                                    {result.content}
                                                </p>
                                            </div>
                                        </div>

                                        {/* 오른쪽 버튼 영역 */}
                                        <div className="flex md:flex-col justify-end md:justify-center items-stretch min-w-[140px]">
                                            <Button
                                                variant="outline"
                                                className="h-12 font-bold rounded-2xl transition-all shadow-sm border-2 bg-white/80 border-[#5A8AB2]/30 text-[#5A8AB2] hover:bg-[#5A8AB2]/10 hover:border-[#5A8AB2] hover:text-[#03346C]"
                                                onClick={() => handleOpenModal(result)}
                                                style={{ fontFamily: "'Jua', sans-serif" }}
                                            >
                                                <FileText className="w-4 h-4 mr-2" />
                                                소감문 확인/작성
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-20 bg-white/60 backdrop-blur-xl border border-white/50 rounded-[32px] shadow-sm">
                                <p className="text-[#03346C] font-bold text-lg">화상 상담 내역이 없습니다.</p>
                            </div>
                        )}
                    </div>
                </main>

                <ChatbotLauncher />
            </div>

            {/* 소감문 작성/수정 모달 */}
            <FeedbackModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                session={selectedSession}
            />
        </div>
    );
}
