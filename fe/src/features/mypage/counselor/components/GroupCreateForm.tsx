import type { GroupCreateData } from '@/types/counselor';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import ScheduleCalendar from '@/components/common/ScheduleCalendar';

interface GroupCreateFormProps {
    data: GroupCreateData;
    onChange: (data: GroupCreateData) => void;
    onSubmit: () => void;
}

const TIME_SLOTS = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
];

export default function GroupCreateForm({ data, onChange, onSubmit }: GroupCreateFormProps) {
    const updateField = (field: keyof GroupCreateData, value: any) => {
        onChange({ ...data, [field]: value });
    };

    const calculateEndTime = (startTime: string) => {
        if (!startTime) return "";
        const [hour, minute] = startTime.split(':').map(Number);
        const endHour = hour + 2;
        return `${String(endHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    };

    const handleStartTimeChange = (startTime: string) => {
        const endTime = calculateEndTime(startTime);
        onChange({
            ...data,
            startTime,
            endTime
        });
    };

    const isPastTime = (time: string) => {
        if (!data.date) return false;
        const now = new Date();
        const selectedDate = new Date(data.date);
        const [hours, minutes] = time.split(':').map(Number);
        selectedDate.setHours(hours, minutes, 0, 0);
        return selectedDate < now;
    };

    const handleSubmit = () => {
        if (data.startTime && isPastTime(data.startTime)) {
            alert('이미 지난 시간입니다. 시간을 다시 선택해주세요.');
            return;
        }
        onSubmit();
    };

    const isCapacityValid = data.limit >= 2 && data.limit <= 10;
    const isTimeValid = data.startTime !== '' && data.endTime !== '';

    const isValid = data.title.trim() !== '' &&
        data.date !== undefined &&
        isTimeValid &&
        isCapacityValid;

    return (
        <div className="p-6 rounded-[32px] bg-white/85 backdrop-blur-2xl border border-white/80 shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] flex flex-col gap-4">
            <div className="shrink-0">
                <h1 className="text-xl font-bold whitespace-nowrap text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                    집단상담 개설
                </h1>
            </div>

            <div className="flex flex-col gap-4">
                {/* Title */}
                <div>
                    <label className="text-sm font-bold text-[#03346C] mb-1.5 block ml-1" style={{ fontFamily: "'Jua', sans-serif" }}>상담 제목</label>
                    <Input
                        placeholder="상담 제목 입력"
                        value={data.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        className="bg-white/60 border-white/60 text-[#011E4F] placeholder:text-[#5A8AB2]/50 focus:border-[#03346C] h-10 text-sm rounded-xl backdrop-blur-sm transition-all shadow-sm"
                    />
                </div>

                {/* Main Content Grid */}
                <div>
                    <label className="text-sm font-bold text-[#03346C] mb-3 block ml-1" style={{ fontFamily: "'Jua', sans-serif" }}>상담 일정 및 참여 인원</label>
                    <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4">
                        {/* Calendar */}
                        <ScheduleCalendar
                            selectedDate={data.date}
                            onDateSelect={(date) => {
                                onChange({
                                    ...data,
                                    date: date,
                                    startTime: '',
                                    endTime: ''
                                });
                            }}
                            scheduledDates={[]}
                            className="h-full"
                        />

                        {/* Right Details */}
                        {/* Right Details */}
                        <div className="flex flex-col gap-6 justify-center px-2">
                            {/* Date Display */}
                            <div>
                                <label className="text-[#5A8AB2] text-xs font-bold mb-2 block">선택된 날짜</label>
                                <div className="w-full h-12 bg-white border border-gray-200 rounded-2xl flex items-center px-5 text-[#03346C] text-sm font-bold shadow-sm transition-all hover:bg-gray-50">
                                    {data.date ? format(data.date, "yyyy년 M월 d일", { locale: ko }) : <span className="text-[#5A8AB2]/50">날짜를 선택해주세요</span>}
                                </div>
                            </div>

                            {/* Time Select */}
                            <div>
                                <label className="text-[#5A8AB2] text-xs font-bold mb-2 block">시작 시간 (2시간 진행)</label>
                                <div className="relative">
                                    <select
                                        value={data.startTime}
                                        onChange={(e) => handleStartTimeChange(e.target.value)}
                                        className={cn(
                                            "w-full h-12 bg-white border border-gray-200 rounded-2xl px-5 text-[#03346C] text-sm font-bold shadow-sm outline-none appearance-none cursor-pointer transition-all hover:bg-gray-50 focus:ring-2 focus:ring-[#03346C]/20",
                                            !data.startTime && "text-[#5A8AB2]/50"
                                        )}
                                    >
                                        <option value="" disabled>시작 시간 선택</option>
                                        {TIME_SLOTS.map(time => (
                                            <option key={time} value={time} disabled={isPastTime(time)} className="text-[#03346C] font-medium bg-white">
                                                {time} {isPastTime(time) ? "(마감)" : ""}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#5A8AB2]">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                    </div>
                                </div>
                            </div>

                            {/* Capacity */}
                            <div>
                                <label className="text-[#5A8AB2] text-xs font-bold mb-2 block">인원 제한 (2~10명)</label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        inputMode="numeric"
                                        min={2}
                                        max={10}
                                        step={1}
                                        value={data.limit || ''}
                                        onChange={(e) => updateField('limit', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                                        className={cn(
                                            "w-full h-12 bg-white border border-gray-200 rounded-2xl px-5 pr-12 text-[#03346C] text-sm font-bold shadow-sm outline-none transition-all hover:bg-gray-50 focus:ring-2 focus:ring-[#03346C]/20",
                                            !isCapacityValid && "ring-2 ring-red-400 bg-red-50 text-red-600"
                                        )}
                                    />
                                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[#5A8AB2] text-sm font-bold">명</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-2 mt-auto">
                <Button
                    onClick={handleSubmit}
                    disabled={!isValid}
                    className="w-full h-11 text-base font-bold bg-[#03346C] hover:bg-[#011E4F] text-white rounded-xl shadow-lg transition-all active:scale-[0.98]"
                    style={{ fontFamily: "'Jua', sans-serif" }}
                >
                    상담 개설하기
                </Button>
            </div>
        </div>
    );
}
