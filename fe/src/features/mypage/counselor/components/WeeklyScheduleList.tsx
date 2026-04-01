import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import type { ScheduleItem } from "@/types/counselor";
import { getCategoryLabel } from "@/constants/categoryLabels";

interface WeeklyScheduleListProps {
    schedules: ScheduleItem[];
}

export default function WeeklyScheduleList({ schedules }: WeeklyScheduleListProps) {
    const navigate = useNavigate();

    const handleScheduleClick = (schedule: ScheduleItem) => {
        // 날짜를 쿼리 파라미터로 전달
        navigate(`/counselor/schedule?date=${schedule.date}`);
    };

    return (
        <Card className="h-full bg-white/80 backdrop-blur-sm border border-white/30 rounded-[32px] shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] overflow-hidden flex flex-col">
            <CardHeader className="pb-2 px-6 pt-6 shrink-0">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-bold text-[#03346C] flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-[#03346C] rounded-full"></span>
                        이번주 일정
                    </CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate('/counselor/schedule')}
                        className="h-8 w-8 rounded-full text-[#5A8AB2] hover:bg-[#5A8AB2]/10 hover:text-[#03346C] transition-colors"
                        aria-label="더보기"
                    >
                        <Plus className="h-5 w-5" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="px-5 pb-5 overflow-y-auto custom-scrollbar flex-1">
                {schedules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 opacity-50">
                        <svg className="w-12 h-12 text-[#5A8AB2] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        <p className="text-sm font-medium text-[#5A8AB2]">이번주 일정이 없습니다.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {schedules.map((s) => (
                            <div
                                key={s.id}
                                onClick={() => handleScheduleClick(s)}
                                className="group flex justify-between items-center p-3 rounded-2xl bg-white/40 hover:bg-white/60 border border-white/40 hover:border-white/60 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col items-center justify-center bg-[#03346C]/10 rounded-xl px-2 py-1 min-w-[44px]">
                                        <span className="text-[9px] font-bold text-[#5A8AB2] uppercase">{s.date.split('-')[1]}월</span>
                                        <span className="text-sm font-black text-[#03346C]">{s.date.split('-')[2]}일</span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-[#011E4F] text-sm group-hover:text-[#03346C] transition-colors truncate">{s.title}</p>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${s.type === '개인'
                                                ? 'bg-blue-100/50 text-blue-700'
                                                : 'bg-indigo-100/50 text-indigo-700'
                                                }`}>
                                                {s.type}
                                            </span>
                                            {s.type === '개인' ? (
                                                <span className="text-[10px] font-bold text-[#5A8AB2] bg-white border border-blue-100 px-1.5 py-0.5 rounded-md">
                                                    {getCategoryLabel(s.category)}
                                                </span>
                                            ) : (
                                                <div className="flex items-center gap-1 text-[10px] font-bold text-[#03346C] bg-[#FAFBFC] px-1.5 py-0.5 rounded-md border border-[#E7EAEF]">
                                                    <Users className="w-3 h-3 text-[#03346C]/60" />
                                                    <span>{s.currentParticipants || 0}/{s.limit}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right pl-2 shrink-0">
                                    <span className="block text-xs font-black text-[#03346C] bg-white/60 px-2 py-1 rounded-lg shadow-inner border border-white/40 whitespace-nowrap">
                                        {s.time.replace(/:00/g, '')}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}


            </CardContent>
        </Card>
    );
}
