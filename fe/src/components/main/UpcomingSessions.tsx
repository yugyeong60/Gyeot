import { useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/store/authStore';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import SessionCard from '@/components/common/SessionCard';

export interface SessionData {
    id: string | number;
    type: 'INDIVIDUAL' | 'GROUP';
    title: string;
    partnerName: string; // 청소년에게는 상담사 이름, 상담사에게는 청소년 이름
    date: string;
    startTime: string;
    endTime?: string;
    time: string; // 표시용 시간 (예: "HH:mm")
    category?: string;
}

interface UpcomingSessionsProps {
    sessions: SessionData[];
    role: 'YOUTH' | 'COUNSELOR';
    isLoading?: boolean;
}

export default function UpcomingSessions({ sessions = [], role, isLoading }: UpcomingSessionsProps) {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState<SessionData | null>(null);

    const nextSlide = () => {
        if (sessions.length === 0) return;
        setCurrentSlide((prev) => (prev + 1) % sessions.length);
    };

    const prevSlide = () => {
        if (sessions.length === 0) return;
        setCurrentSlide((prev) => (prev - 1 + sessions.length) % sessions.length);
    };

    if (isLoading) {
        return (
            <div className="w-full max-w-[280px] h-[260px] bg-white/30 backdrop-blur-md rounded-[24px] border border-white/30 animate-pulse flex items-center justify-center">
                <div className="text-[#03346C]/30 text-xs">일정을 확인하고 있어요...</div>
            </div>
        );
    }

    if (sessions.length === 0) {
        return (
            <div className="w-full max-w-[280px] h-[260px] bg-white/5 backdrop-blur-sm rounded-[24px] border border-white/10 border-dashed flex items-center justify-center p-6">
                <p className="text-white/50 text-[13px] text-center font-medium">예정된 상담 일정이 없습니다.</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-[600px] flex flex-col gap-2 animate-in fade-in slide-in-from-right duration-1000 items-center justify-center">
            {/* 메인 캐러셀 영역 */}
            <div className="relative w-full flex items-center justify-center gap-12">

                {/* 왼쪽 버튼 */}
                {sessions.length > 1 && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={prevSlide}
                        className="h-11 w-11 shrink-0 rounded-full bg-[#03346C] hover:bg-[#0455A8] text-white z-40 transition-all shadow-md border border-[#03346C]/20"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                )}

                {/* 3D 카드 캐러셀 컨테이너 */}
                <div
                    className="relative h-[360px] w-full max-w-[400px] flex items-center justify-center"
                    style={{ perspective: '1000px' }}
                >
                    {sessions.map((schedule, idx) => {
                        const diff = idx - currentSlide;
                        let offset = diff;
                        if (sessions.length === 3) {
                            if (diff > 1) offset = diff - 3;
                            if (diff < -1) offset = diff + 3;
                        }

                        const isActive = offset === 0;
                        const isRight = offset === 1 || offset === -2;
                        const isLeft = offset === -1 || offset === 2;

                        let transform = 'translateX(0) scale(1.15) translateZ(40px)';
                        let zIndex = 30;
                        let opacity = 1;

                        if (isRight) {
                            transform = 'translateX(160px) scale(0.9) rotateY(-25deg) translateZ(-100px)';
                            zIndex = 20;
                            opacity = 0.5;
                        } else if (isLeft) {
                            transform = 'translateX(-160px) scale(0.9) rotateY(25deg) translateZ(-100px)';
                            zIndex = 20;
                            opacity = 0.5;
                        }

                        return (
                            <SessionCard
                                key={schedule.id}
                                session={{
                                    ...schedule,
                                    status: 'WAITING' // UpcomingSessions mostly deals with waiting/approved
                                }}
                                onEntryClick={() => {
                                    setSelectedSchedule(schedule);
                                    setIsModalOpen(true);
                                }}
                                isActive={isActive}
                                className="absolute"
                                style={{
                                    transform,
                                    zIndex,
                                    opacity,
                                }}
                                onClick={() => isActive ? null : setCurrentSlide(idx)}
                            />
                        );
                    })}
                </div>

                {/* 오른쪽 버튼 */}
                {sessions.length > 1 && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={nextSlide}
                        className="h-11 w-11 shrink-0 rounded-full bg-[#03346C] hover:bg-[#0455A8] text-white z-40 transition-all shadow-md border border-[#03346C]/20"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </Button>
                )}
            </div>

            {/* 인디케이터 */}
            {sessions.length > 1 && (
                <div className="flex justify-center gap-1.5 pt-1.5">
                    {sessions.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            className={`h-1 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-5 bg-[#03346C]' : 'w-1 bg-[#03346C]/20'}`}
                        />
                    ))}
                </div>
            )}

            {/* 입장 확인 모달 */}
            <ConfirmModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={() => {
                    if (selectedSchedule) {
                        const counselingTitle = selectedSchedule.type === 'INDIVIDUAL'
                            ? (role === 'COUNSELOR' ? `${selectedSchedule.partnerName}님과 개인 상담` : `${selectedSchedule.partnerName} 상담사님과 개인 상담`)
                            : selectedSchedule.title;

                        navigate('/consultation', {
                            state: {
                                userName: user?.name || (role === 'COUNSELOR' ? '상담사' : '친구'),
                                counselingTitle: counselingTitle,
                                roomId: selectedSchedule.id
                            }
                        });
                    }
                    setIsModalOpen(false);
                }}
                title="상담 입장"
                description="상담 방으로 입장하시겠습니까?"
                confirmText="입장하기"
                cancelText="취소"
            />
        </div>
    );
}