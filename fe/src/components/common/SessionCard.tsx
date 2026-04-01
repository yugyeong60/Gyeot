import { Calendar, Video, Clock, User, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '@/constants/categoryLabels';

export interface SessionCardData {
    id: string | number;
    type: 'INDIVIDUAL' | 'GROUP';
    title: string;
    partnerName: string;
    date: string;
    time: string;
    startTime: string;
    status: string;
    category?: string;
}

interface SessionCardProps {
    session: SessionCardData;
    onEntryClick: (id: string | number) => void;
    isActive?: boolean;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
}

export default function SessionCard({
    session,
    onEntryClick,
    isActive = true,
    className = "",
    style = {},
    onClick
}: SessionCardProps) {
    return (
        <Card
            className={`w-full transition-all duration-700 ease-out rounded-[24px] shadow-[0_4px_20px_0_rgba(31,38,135,0.2)] overflow-hidden cursor-pointer border
                ${isActive
                    ? 'bg-white/85 backdrop-blur-3xl border-white/70'
                    : 'bg-white/45 backdrop-blur-md border-white/40'}
                ${className}
            `}
            style={{
                ...style,
                transformStyle: 'preserve-3d',
                pointerEvents: isActive ? 'auto' : 'none'
            }}
            onClick={onClick}
        >
            <CardContent className="p-5">
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <div className={`px-2.5 py-1 rounded-full text-[11px] font-black tracking-tight flex items-center gap-1.5 border shadow-sm ${session.type === 'INDIVIDUAL'
                                ? 'bg-blue-50/80 text-blue-600 border-blue-200/50'
                                : 'bg-purple-50/80 text-purple-600 border-purple-200/50'
                                }`} style={{ fontFamily: "'Jua', sans-serif" }}>
                                {session.type === 'INDIVIDUAL' ? <User size={12} className="opacity-80" /> : <Users size={12} className="opacity-80" />}
                                {session.type === 'INDIVIDUAL' ? '개인 상담' : '집단 상담'}
                            </div>
                            {session.category && (
                                <div className="px-2.5 py-1 rounded-full text-[11px] font-black tracking-tight border shadow-sm bg-emerald-50/80 text-emerald-600 border-emerald-200/50" style={{ fontFamily: "'Jua', sans-serif" }}>
                                    {CATEGORY_LABELS[session.category] || session.category}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-1 text-[#03346C]/80 text-[11px] font-bold">
                            <Calendar className="w-3 h-3 text-[#03346C]" />
                            <time>{session.date.replace(/-/g, '.')}</time>
                        </div>
                    </div>

                    <div className="h-16 flex flex-col justify-center">
                        {session.type === 'INDIVIDUAL' ? (
                            <>
                                <p className="text-[#5A8AB2] text-xs font-bold mb-1">상담사</p>
                                <h3 className="text-[#03346C] text-lg font-black tracking-tight leading-snug" style={{ fontFamily: "'Jua', sans-serif" }}>
                                    {session.partnerName}
                                </h3>
                            </>
                        ) : (
                            <h3 className="text-[#03346C] text-lg font-black mb-0.5 line-clamp-2 tracking-tight leading-snug" style={{ fontFamily: "'Jua', sans-serif" }}>
                                {session.title}
                            </h3>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2.5 pt-0.5">
                        <div className="flex items-center gap-1 bg-[#03346C]/5 px-2 py-1.5 rounded-lg border border-[#03346C]/10 shrink-0">
                            <Clock className="w-3.5 h-3.5 text-[#03346C]" />
                            <time className="text-base font-black text-[#03346C]">{session.startTime}</time>
                        </div>
                        <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEntryClick(session.id);
                            }}
                            className="flex-1 bg-[#03346C] text-white hover:bg-[#0455A8] rounded-lg py-3 font-black text-[12px] transition-all shadow-sm flex gap-1 items-center justify-center h-8"
                            style={{ fontFamily: "'Jua', sans-serif" }}
                        >
                            <Video className="w-3.5 h-3.5" />
                            입장
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
