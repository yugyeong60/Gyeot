import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { MessageSquare, User, BookOpen, ChevronRight, X } from 'lucide-react';
import { applyGroupSession } from '@/counseling/api/counselingApi';
import { type CounselingSession } from '@/types/counselor';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface GroupApplyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (data: { date: string; time: string; counselor: string; note: string; type: string }) => void;
    session: CounselingSession | null;
}

export default function GroupApplyModal({ isOpen, onClose, onSuccess, session }: GroupApplyModalProps) {
    const [preSessionNote, setPreSessionNote] = useState('');
    const [loading, setLoading] = useState(false);

    if (!session) return null;

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await applyGroupSession(session.counselingId, preSessionNote);

            // 성공 데이터 준비
            const resultData = {
                date: session.date,
                time: session.time,
                counselor: session.counselorName || '',
                note: preSessionNote,
                type: '집단 상담',
            };

            onSuccess(resultData);
            onClose();
            setPreSessionNote(''); // 상태 초기화
        } catch (error) {
            console.error('Failed to apply:', error);
            alert('상담 신청에 실패했습니다. 다시 시도해 주세요.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent showCloseButton={false} className="max-w-[500px] p-0 overflow-hidden border-none bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-[0_30px_80px_rgba(0,0,0,0.2)]">
                <DialogHeader className="p-8 pb-0 relative">
                    <DialogTitle className="flex items-center gap-3 text-xl font-black text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                        <div className="p-2.5 bg-[#03346C]/5 rounded-2xl">
                            <MessageSquare className="w-6 h-6 text-[#03346C]" />
                        </div>
                        상담 상세 정보
                    </DialogTitle>
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 p-2 hover:bg-black/5 rounded-full transition-colors text-[#5A8AB2]"
                    >
                        <X className="w-5 h-5" />
                        <span className="sr-only">닫기</span>
                    </button>
                </DialogHeader>

                <div className="p-8 space-y-7">
                    {/* Counselor Info */}
                    <div className="space-y-2.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-black text-[#5A8AB2] ml-1 uppercase tracking-wider">
                            <User className="w-3 h-3" /> 상담사
                        </label>
                        <div className="w-full bg-[#03346C]/5 border border-[#03346C]/10 rounded-[24px] px-6 py-4.5 text-[#03346C] font-black text-lg shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {session.counselorName || '상담사'} 상담사
                        </div>
                    </div>

                    {/* Title Info */}
                    <div className="space-y-2.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-black text-[#5A8AB2] ml-1 uppercase tracking-wider">
                            <BookOpen className="w-3 h-3" /> 상담 주제 / 제목
                        </label>
                        <div className="w-full bg-[#03346C]/5 border border-[#03346C]/10 rounded-[24px] px-6 py-4.5 text-[#011E4F] font-black text-lg shadow-sm leading-tight" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {session.title}
                        </div>
                    </div>

                    {/* Date/Time Info (Added for clarity since it's a modal) */}
                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#5A8AB2]">상담 일시</span>
                        <span className="text-sm font-black text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {format(new Date(session.date), 'yyyy. MM. dd', { locale: ko })} | {session.time}
                        </span>
                    </div>

                    {/* Notes Input */}
                    <div className="space-y-2.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-black text-[#5A8AB2] ml-1 uppercase tracking-wider">
                            <MessageSquare className="w-3 h-3" />
                            상담 전 전달하고 싶은 내용
                            <span className="text-[#5A8AB2]/40 font-bold ml-1 text-[9px] lowercase italic">(optional)</span>
                        </label>
                        <textarea
                            value={preSessionNote}
                            onChange={(e) => setPreSessionNote(e.target.value)}
                            placeholder="상담사에게 미리 전달하고 싶은 내용이 있다면 자유롭게 작성해 주세요."
                            className="w-full bg-white border border-[#03346C]/10 rounded-[28px] px-6 py-5 text-[#03346C] placeholder-[#5A8AB2]/30 h-[160px] resize-none focus:outline-none focus:ring-2 focus:ring-[#5A8AB2]/30 focus:border-[#5A8AB2]/40 transition-all shadow-inner font-medium text-[13px] leading-relaxed"
                        />
                    </div>
                </div>

                {/* Submit Button - Fixed at bottom */}
                <div className="p-2 pt-0">
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full h-[72px] bg-[#213555] hover:bg-[#1a2b45] text-white rounded-[32px] text-xl font-black shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group"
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
            </DialogContent>
        </Dialog>
    );
}
