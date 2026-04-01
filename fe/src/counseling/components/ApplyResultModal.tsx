import { useNavigate } from 'react-router-dom';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Check, Home, CalendarCheck } from 'lucide-react';

interface ApplyResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: {
        date: string;
        time: string;
        counselor: string;
        note: string;
        type: string;
    } | null;
}

export default function ApplyResultModal({ isOpen, onClose, data }: ApplyResultModalProps) {
    const navigate = useNavigate();

    if (!data) return null;

    const infoItems = [
        { label: '상담사', value: `${data.counselor} 전문상담사`, textColor: 'text-[#03346C]' },
        { label: '상담 종류', value: data.type, textColor: 'text-[#011E4F]' },
        { label: '요청사항', value: data.note || '없음', textColor: 'text-[#5A8AB2]', isLong: true }
    ];

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            {/* 모달 너비를 520px로 확장하여 한 줄 텍스트가 잘리지 않게 함 */}
            <DialogContent className="max-w-[520px] p-0 overflow-hidden border-none bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-[0_30px_80px_rgba(0,0,0,0.2)] font-[Pretendard]">

                <DialogHeader className="p-10 pb-6 flex flex-col items-center text-center relative z-10">
                    <div
                        className="w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg animate-in zoom-in duration-500"
                        style={{ background: 'linear-gradient(135deg, #03346C 0%, #0455A8 100%)' }}
                    >
                        <Check className="w-10 h-10 text-white stroke-[3.5]" />
                    </div>
                    <DialogTitle className="text-3xl font-black mb-2 tracking-tight" style={{ fontFamily: "'Jua', sans-serif" }}>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03346C] via-[#0455A8] to-[#5A8AB2]">
                            예약 확정
                        </span>
                    </DialogTitle>
                    <p className="text-[#5A8AB2] text-[17px] font-semibold">상담 예약이 성공적으로 완료되었습니다.</p>
                </DialogHeader>

                <div className="px-10 flex items-center">
                    <div className="flex-1 border-t-2 border-[#03346C]/10" />
                </div>

                <div className="p-10 py-10 relative z-10">
                    {/* 날짜와 시간: 엔터 없이 한 줄(flex-row)로 배치 */}
                    <div className="mb-12 flex items-center justify-center gap-4 animate-in fade-in-up slide-in-from-bottom-2 duration-700">
                        <p className="text-[32px] font-black text-[#011E4F] tracking-tighter whitespace-nowrap" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {data.date}
                        </p>
                        {/* 구분선 세로 바 */}
                        <div className="w-[2px] h-8 bg-[#03346C]/10 self-center" />
                        <p className="text-[32px] font-black text-[#0455A8] tracking-tighter whitespace-nowrap" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {data.time}
                        </p>
                    </div>

                    {/* 세부 정보 리스트: 텍스트 크기 강화 */}
                    <div className="space-y-8">
                        {infoItems.map((item, idx) => (
                            <div key={idx} className="flex items-start justify-between gap-8 border-b-2 border-[#03346C]/5 pb-5 last:border-0 last:pb-0">
                                <span className="text-[#5A8AB2] font-black text-[15px] pt-1 uppercase tracking-widest shrink-0">
                                    {item.label}
                                </span>
                                <div className={`font-bold text-[20px] ${item.textColor} ${item.isLong ? 'max-w-[260px] max-h-[80px] overflow-y-auto break-keep leading-relaxed font-semibold text-right pr-2' : 'text-right'}`}>
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 하단 버튼 영역 */}
                <div className="p-6 bg-[#03346C]/5 flex flex-row gap-4 relative z-10 border-t border-white/60">
                    <Button
                        onClick={() => { onClose(); navigate('/youth'); }}
                        variant="outline"
                        className="flex-1 border-none bg-white/60 text-[#5A8AB2] hover:bg-white hover:text-[#03346C] font-bold h-16 rounded-2xl text-[18px] transition-all duration-300"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        <Home className="w-5 h-5 mr-2" />
                        홈으로
                    </Button>
                    <Button
                        onClick={() => { onClose(); navigate('/youth/mypage'); }}
                        className="flex-1 bg-[#03346C] hover:bg-[#0455A8] text-white shadow-md hover:shadow-lg font-bold h-16 rounded-2xl text-[18px] transition-all duration-300"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        <CalendarCheck className="w-5 h-5 mr-2" />
                        내 예약 확인
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}