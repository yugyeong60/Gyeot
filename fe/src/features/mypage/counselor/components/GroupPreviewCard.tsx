import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { GroupCreateData } from '@/types/counselor';
import type { CounselorInfoResponse } from '@/types/api';
// import { CATEGORY_LABEL_MAP } from '@/constants/counseling'; // Removed

interface GroupPreviewCardProps {
    data: GroupCreateData;
    counselorProfile?: CounselorInfoResponse | null;
}

export default function GroupPreviewCard({ data, counselorProfile }: GroupPreviewCardProps) {
    // Format date similar to usage in youth page or just simplify
    // Youth page uses: 2024-02-15 format mock data.
    const formattedDate = data.date ? format(data.date, 'yyyy-MM-dd', { locale: ko }) : 'YYYY-MM-DD';
    const timeRange = data.startTime && data.endTime ? `${data.startTime} ~ ${data.endTime}` : '00:00 ~ 00:00';

    return (
        <div className="w-full flex justify-center pb-4 animate-in fade-in zoom-in duration-500">
            {/* Card Container mimicking GroupSessionCard with Premium Style */}
            <div
                className="w-full max-w-xl bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[40px] p-8 transition-all duration-300 shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] hover:shadow-[0_40px_80px_rgba(31,38,135,0.2)] hover:scale-[1.02]"
            >
                <div className="flex justify-between items-start mb-6">
                    {/* Badge/Info */}
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-[#5A8AB2] uppercase tracking-[0.2em]">Preview</span>
                        <span className="text-xl font-bold text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                            {counselorProfile ? `${counselorProfile.nickname} 상담사` : '상담사 정보'}
                        </span>
                    </div>

                    {/* Apply Button (Visual only) */}
                    <Button
                        disabled
                        className="bg-[#03346C] text-white text-xs font-bold px-5 py-1.5 h-auto opacity-80 cursor-default rounded-full shadow-lg"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        신청하기
                    </Button>
                </div>

                {/* Title Only */}
                <div className="mb-8 mt-6">
                    <h3 className="text-3xl font-extrabold text-[#03346C] leading-tight" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {data.title || '상담 제목을 입력해주세요'}
                    </h3>
                </div>

                {/* Date/Time | Participants - Improved Layout */}
                <div className="flex flex-col gap-4 pt-6 border-t-2 border-[#03346C]/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[#5A8AB2]">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            <span className="text-base font-bold">{formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#5A8AB2]">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <span className="text-base font-bold">{timeRange}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between bg-[#5A8AB2]/10 p-4 rounded-2xl border border-[#5A8AB2]/20">
                        <span className="text-sm font-bold text-[#03346C] uppercase tracking-wider">참여 가능 인원</span>
                        <span className="text-xl font-black text-[#03346C]">
                            0 / {data.limit} <span className="text-sm font-bold ml-0.5">명</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
