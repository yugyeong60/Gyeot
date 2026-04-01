import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { MessageSquare, User, Calendar, X, Loader2, ChevronRight, PenLine } from 'lucide-react';
import { useYouthDiary, useCreateYouthDiary, useUpdateYouthDiary } from '@/features/youth/hooks/useYouthData';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface SessionResult {
    id: number;
    date: string;
    counselor: string;
    type: string;
    content: string;
}

interface FeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    session: SessionResult | null;
    onSave?: (sessionId: number, feedback: string) => void;
}

export default function FeedbackModal({
    isOpen,
    onClose,
    session,
    onSave,
}: FeedbackModalProps) {
    const [feedback, setFeedback] = useState('');

    // 백엔드 데이터 조회
    const { data: diaryData, isLoading: isDiaryLoading } = useYouthDiary(session?.id as number, isOpen);

    // 뮤테이션 훅
    const createMutation = useCreateYouthDiary();
    const updateMutation = useUpdateYouthDiary();

    // 초기값 설정
    useEffect(() => {
        if (isOpen && diaryData) {
            setFeedback(diaryData.record || '');
        } else if (isOpen && !diaryData) {
            setFeedback('');
        }
    }, [isOpen, diaryData]);

    if (!session) return null;

    const handleSave = async () => {
        if (!feedback.trim()) return;

        try {
            if (diaryData) {
                await updateMutation.mutateAsync({
                    counselingId: session.id,
                    data: { record: feedback }
                });
            } else {
                await createMutation.mutateAsync({
                    counselingId: session.id,
                    data: { record: feedback }
                });
            }
            if (onSave) onSave(session.id, feedback);
            onClose();
        } catch (error) {
            console.error('소감문 저장 실패:', error);
            alert('소감문 저장 중 오류가 발생했습니다.');
        }
    };

    const isEditing = !!diaryData;
    const isSaving = createMutation.isPending || updateMutation.isPending;

    // 공통 폰트 스타일 객체
    const juaFont = { fontFamily: "'Jua', sans-serif" };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent showCloseButton={false} className="max-w-[540px] p-0 overflow-hidden border-none bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-[0_30px_80px_rgba(0,0,0,0.2)]">
                <DialogHeader className="p-8 pb-0 relative">
                    <DialogTitle className="flex items-center gap-3 text-xl font-black text-[#03346C]" style={juaFont}>
                        <div className="p-2.5 bg-[#03346C]/5 rounded-2xl">
                            <PenLine className="w-6 h-6 text-[#03346C]" />
                        </div>
                        상담 소감문 {isEditing ? '수정' : '작성'}
                    </DialogTitle>
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 p-2 hover:bg-black/5 rounded-full transition-colors text-[#5A8AB2]"
                    >
                        <X className="w-5 h-5" />
                        <span className="sr-only">닫기</span>
                    </button>
                </DialogHeader>

                {isDiaryLoading ? (
                    <div className="h-[400px] flex flex-col items-center justify-center gap-4 text-[#5A8AB2]">
                        <Loader2 className="w-10 h-10 animate-spin opacity-50" />
                        <p className="font-black text-lg" style={juaFont}>소감문을 불러오는 중...</p>
                    </div>
                ) : (
                    <div className="p-8 space-y-7">
                        {/* 상담 정보 요약 카드 */}
                        <div className="bg-[#03346C]/5 border border-[#03346C]/10 rounded-[32px] p-6 space-y-4 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className={`px-3 py-1 rounded-xl text-[11px] font-black border ${session.type === '개인' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-green-100 text-green-700 border-green-200'}`} style={juaFont}>
                                    {session.type} 상담
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold text-[#5A8AB2]" style={juaFont}>
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {format(new Date(session.date), 'yyyy. MM. dd', { locale: ko })}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <User className="w-3.5 h-3.5" />
                                        {session.counselor} 상담사
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-1.5 text-[10px] font-black text-[#5A8AB2] uppercase tracking-wider" style={juaFont}>
                                    <MessageSquare className="w-3 h-3" /> 상담 일지 요약
                                </label>
                                <p className="text-[#011E4F] text-[15px] leading-relaxed font-medium break-keep opacity-80 bg-white/50 p-4 rounded-2xl border border-white/60" style={juaFont}>
                                    {session.content}
                                </p>
                            </div>
                        </div>

                        {/* 소감문 입력 영역 */}
                        <div className="space-y-2.5">
                            <label className="flex items-center gap-1.5 text-[11px] font-black text-[#5A8AB2] ml-1 uppercase tracking-wider" style={juaFont}>
                                <PenLine className="w-3 h-3" />
                                우리가 나눈 이야기는 어떠셨나요?
                            </label>
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                placeholder="상담을 통해 느낀 점이나 변화된 점, 혹은 아쉬웠던 점 등을 자유롭게 작성해주세요."
                                className="w-full bg-white border border-[#03346C]/10 rounded-[32px] px-7 py-6 text-[#03346C] placeholder-[#5A8AB2]/30 h-[220px] resize-none focus:outline-none focus:ring-2 focus:ring-[#5A8AB2]/30 focus:border-[#5A8AB2]/40 transition-all shadow-inner font-medium text-[16px] leading-relaxed"
                                style={juaFont}
                                disabled={isSaving}
                            />
                        </div>

                        {/* 하단 버튼 */}
                        <div className="p-2 pt-0">
                            <Button
                                onClick={handleSave}
                                disabled={!feedback.trim() || isSaving}
                                className="w-full h-[72px] bg-[#03346C] hover:bg-[#0455A8] text-white rounded-[32px] text-xl font-black shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group"
                                style={juaFont}
                            >
                                {isSaving ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <>
                                        소감문 {isEditing ? '수정 완료하기' : '작성 완료하기'}
                                        <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}