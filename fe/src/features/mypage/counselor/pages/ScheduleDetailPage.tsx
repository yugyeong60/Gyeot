import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { format, parse } from 'date-fns';
import { ko } from 'date-fns/locale';
import { ScheduleCalendar } from '@/components/common';
import { Button } from '@/components/ui/button';
import { getConfirmedSchedules, getApprovedYouth } from '../api/mypageApi';
import type { Schedule } from '@/types/counselor';
import type { ApprovedYouthResponse } from '@/types/api';
import { Clock, Calendar as CalendarIcon, Video, ChevronRight, ChevronLeft, User, Users } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { openCounseling } from '@/counseling/api/counselingApi';
import mainBg from '@/assets/main-bg.jpg';
import { Skeleton } from '@/components/ui/skeleton';
import { getCategoryLabel } from '@/constants/categoryLabels';

export default function ScheduleDetailPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuthStore();

    // URL에서 날짜 파라미터 읽기
    const dateParam = searchParams.get('date');
    const initialDate = dateParam
        ? parse(dateParam, 'yyyy-MM-dd', new Date())
        : new Date();

    const [date, setDate] = useState<Date | undefined>(initialDate);
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [scheduledDates, setScheduledDates] = useState<Date[]>([]);
    const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
    const [approvedYouths, setApprovedYouths] = useState<ApprovedYouthResponse[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(undefined);
    const [page, setPage] = useState(0);

    // URL의 id 파라미터를 확인하여 자동 선택
    useEffect(() => {
        const idParam = searchParams.get('id');
        if (idParam && schedules.length > 0) {
            const target = schedules.find(s => s.id === idParam);
            if (target) {
                if (selectedSchedule?.id !== target.id) {
                    handleScheduleClick(target);
                }
            }
        }
    }, [schedules, searchParams]);

    // Fetch Schedules logic
    useEffect(() => {
        const fetchSchedules = async () => {
            setIsLoadingList(true);
            try {
                const fetchedData = await getConfirmedSchedules();

                const allData = fetchedData;

                // Extract unique dates for calendar indicators
                const uniqueDates = Array.from(new Set(allData.map(s => s.date)))
                    .map(dateStr => new Date(dateStr));
                setScheduledDates(uniqueDates);

                // Filter for the selected date list
                if (date) {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const filtered = allData.filter(s => s.date === dateStr);
                    setSchedules(filtered);
                } else {
                    setSchedules(allData);
                }

                if (!searchParams.get('id')) {
                    setSelectedSchedule(null);
                    setApprovedYouths([]);
                }
            } catch (error) {
                console.error("Failed to fetch schedules", error);
            } finally {
                setIsLoadingList(false);
            }
        };

        fetchSchedules();
    }, [date]);

    // Reset pagination when schedules change
    useEffect(() => {
        setPage(0);
    }, [schedules]);

    // Fetch Detail when a schedule is clicked
    const handleScheduleClick = async (schedule: Schedule) => {
        if (selectedSchedule?.id === schedule.id && approvedYouths.length > 0) return;

        setSelectedSchedule(schedule);
        setSelectedStudentId(undefined);

        try {
            const participants = await getApprovedYouth(Number(schedule.id));
            setApprovedYouths(participants);
        } catch (error) {
            console.error("Failed to fetch details", error);
            setApprovedYouths([]);
        }
    };

    const handleEnterRoom = async (schedule: Schedule) => {
        if (confirm("상담 방을 개설하고 입장하시겠습니까?")) {
            try {
                await openCounseling(Number(schedule.id));
            } catch (error) {
                console.error("Failed to open session", error);
            }
            const title = schedule.type === 'INDIVIDUAL' ? '개인 상담' : schedule.category || '집단 상담';
            navigate(`/consultation?roomId=${schedule.id}`, {
                state: {
                    userName: user?.name || '상담사',
                    counselingTitle: title,
                    roomId: schedule.id,
                    sessionId: schedule.id,
                    role: 'COUNSELOR',
                    type: schedule.type
                }
            });
        }
    };

    return (
        <div className="relative w-full h-full">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 -z-10"
                style={{ backgroundImage: `url(${mainBg})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md -z-10" />

            <main className="w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12 h-full overflow-y-auto custom-scrollbar flex items-center justify-center">
                <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-700">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-[#03346C]">상담 상세 내역</h1>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 items-stretch">

                        {/* Left Panel: Calendar */}
                        <div className="lg:basis-[35%] w-full">
                            <div className="space-y-4 p-8 rounded-[40px] h-full flex flex-col text-base bg-white/85 backdrop-blur-2xl border border-white/60 shadow-[0_20px_60px_0_rgba(31,38,135,0.15)] sticky top-8">
                                <div className="mb-2">
                                    <h1 className="text-2xl font-bold whitespace-nowrap text-[#03346C]">
                                        상담 일정 관리
                                    </h1>
                                </div>

                                <div className="space-y-6 flex-1">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-semibold text-[#03346C] ml-1">날짜 선택</label>
                                        </div>
                                        <ScheduleCalendar
                                            selectedDate={date}
                                            onDateSelect={setDate}
                                            scheduledDates={scheduledDates}
                                        />
                                    </div>
                                    <div className="p-4 bg-[#03346C]/5 rounded-2xl border border-[#03346C]/10">
                                        <p className="text-xs text-[#03346C] font-semibold flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            선택한 날짜
                                        </p>
                                        <div className="flex justify-between items-center text-[13px] text-[#03346C] mt-2 font-bold">
                                            <span>{date ? format(date, 'yyyy년 MM월 dd일 EEEE', { locale: ko }) : '전체 일정'}</span>
                                            <span>{schedules.length}건</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Panel: List / Details */}
                        <div className="lg:basis-[65%] w-full flex flex-col gap-6">
                            <div className="bg-white/85 backdrop-blur-2xl border border-white/60 rounded-[40px] p-8 shadow-[0_20px_60px_0_rgba(31,38,135,0.15)] h-full min-h-[600px] flex flex-col">
                                {selectedSchedule ? (
                                    <div className="flex-1 flex flex-col min-h-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/20 pb-4">
                                            <div className="flex items-center gap-3">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => setSelectedSchedule(null)}
                                                    className="h-10 w-10 p-0 rounded-full hover:bg-white/40 text-[#03346C]"
                                                >
                                                    <ChevronLeft className="w-6 h-6" />
                                                </Button>
                                                <div>
                                                    <h2 className="text-2xl font-bold text-[#03346C]">상담 상세 정보</h2>
                                                    <p className="text-sm text-[#5A8AB2]">
                                                        {selectedSchedule.date} {selectedSchedule.time}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                className="bg-[#03346C] hover:bg-[#011E4F] text-white px-6 h-11 rounded-2xl shadow-lg shadow-blue-900/10 transition-all hover:-translate-y-0.5"
                                                onClick={() => handleEnterRoom(selectedSchedule)}
                                            >
                                                <Video className="w-5 h-5 mr-2" />
                                                상담 입장하기
                                            </Button>
                                        </div>

                                        {/* Split View Container */}
                                        <div className="flex flex-col h-full gap-6">
                                            {/* TOP: Participant List (Scrollable) */}
                                            <div className="flex-1 min-h-0 flex flex-col border-b border-black/5 pb-6">
                                                <h3 className="text-lg font-bold text-[#03346C] ml-1 mb-4 flex-shrink-0">참여자 목록 ({approvedYouths.length}명)</h3>

                                                <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                                                    {approvedYouths.map((youth) => (
                                                        <div
                                                            key={youth.youthId}
                                                            onClick={() => setSelectedStudentId(youth.youthId.toString())}
                                                            className={`p-5 rounded-[24px] border transition-all cursor-pointer group flex items-center gap-4 shadow-sm hover:shadow-md ${selectedStudentId === youth.youthId.toString()
                                                                ? 'bg-[#03346C] border-[#03346C] ring-2 ring-[#03346C]/20'
                                                                : 'bg-white/60 border-white/80 hover:bg-white/95'
                                                                }`}
                                                        >
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base shrink-0 ${selectedStudentId === youth.youthId.toString()
                                                                ? 'bg-white/20 text-white'
                                                                : 'bg-gradient-to-br from-blue-100 to-blue-200 text-[#1565C0]'
                                                                }`}>
                                                                {youth.youthNickname[0]}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center justify-between mb-0.5">
                                                                    <h4 className={`font-bold truncate ${selectedStudentId === youth.youthId.toString() ? 'text-white' : 'text-[#1E293B]'}`}>
                                                                        {youth.youthNickname}
                                                                    </h4>
                                                                    {youth.status === 'APPROVED' && (
                                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${selectedStudentId === youth.youthId.toString() ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'}`}>
                                                                            참여중
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className={`text-xs truncate ${selectedStudentId === youth.youthId.toString() ? 'text-white/70' : 'text-[#64748B]'}`}>
                                                                    {/* {youth.description || "요청 사항 없음"} - 상세에서 확인 */}
                                                                    <span className="opacity-80">클릭하여 상세 정보 확인</span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* BOTTOM: Participant Details (Expanded) */}
                                            <div className="h-[55%] min-h-[300px] flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-500">
                                                <h3 className="text-lg font-bold text-[#03346C] ml-1 mb-4 flex items-center gap-2">
                                                    <span className="w-1.5 h-6 bg-[#5A8AB2] rounded-full"></span>
                                                    상담 상세 / 신청 내용
                                                </h3>

                                                {selectedStudentId ? (
                                                    (() => {
                                                        const selectedYouth = approvedYouths.find(y => y.youthId.toString() === selectedStudentId);
                                                        if (!selectedYouth) return null;
                                                        return (
                                                            <div className="bg-white/60 border border-white/80 rounded-[32px] p-6 h-full shadow-inner overflow-hidden flex flex-col">
                                                                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#03346C]/5">
                                                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#03346C] to-[#5A8AB2] flex items-center justify-center text-white text-2xl font-black shadow-lg">
                                                                        {selectedYouth.youthNickname[0]}
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="text-xl font-black text-[#03346C]">{selectedYouth.youthNickname}</h4>

                                                                    </div>
                                                                </div>

                                                                <div className="flex-1 min-h-0 flex flex-col">
                                                                    <label className="text-xs font-bold text-[#5A8AB2] mb-2 uppercase tracking-wide">상담 신청 내용</label>
                                                                    <div className="flex-1 bg-white/50 rounded-2xl p-4 overflow-y-auto border border-white/60 shadow-sm">
                                                                        <p className="text-[#1E293B] text-sm leading-relaxed whitespace-pre-wrap">
                                                                            {selectedYouth.description || "작성된 요청 사항이 없습니다."}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })()
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center bg-white/30 border border-white/40 rounded-[32px] border-dashed text-[#5A8AB2]/70">
                                                        <div className="w-12 h-12 rounded-full bg-[#5A8AB2]/10 flex items-center justify-center mb-3">
                                                            <User className="w-6 h-6" />
                                                        </div>
                                                        <p className="font-bold">목록에서 참여자를 선택하여 상세 정보를 확인하세요</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col h-full">
                                        <div className="mb-6 flex justify-between items-end border-b border-white/20 pb-4">
                                            <div>
                                                <h2 className="text-xl font-bold text-[#03346C]">상담 목록</h2>
                                                <p className="text-sm text-[#5A8AB2] mt-1">
                                                    {date ? format(date, 'yyyy년 MM월 dd일', { locale: ko }) : '전체'} 일정입니다.
                                                </p>
                                            </div>
                                            <Button
                                                onClick={() => setDate(undefined)}
                                                className="bg-[#03346C] hover:bg-[#011E4F] text-white px-6 h-10 rounded-2xl shadow-lg shadow-blue-900/10 transition-all hover:-translate-y-0.5 text-sm font-bold"
                                            >
                                                전체 일정 보기
                                            </Button>
                                        </div>

                                        <div className="space-y-3 flex-1">
                                            {isLoadingList ? (
                                                <div className="space-y-4">
                                                    {[1, 2, 3].map((i) => (
                                                        <div key={i} className="flex items-center gap-5 p-5 bg-white/60 rounded-[32px] border border-white/80 backdrop-blur-md">
                                                            <Skeleton className="w-20 h-10 rounded-xl bg-[#E7EAEF]" />
                                                            <div className="flex-1 space-y-2">
                                                                <Skeleton className="h-4 w-20 rounded-md bg-[#E7EAEF]" />
                                                                <Skeleton className="h-6 w-48 rounded-md bg-[#E7EAEF]" />
                                                            </div>
                                                            <Skeleton className="w-6 h-6 rounded-full bg-[#E7EAEF]" />
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : schedules.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-20 bg-white/30 rounded-3xl border border-white/40 border-dashed">
                                                    <CalendarIcon className="w-12 h-12 text-[#5A8AB2] opacity-50 mb-4" />
                                                    <p className="text-[#5A8AB2] font-medium">상담 일정이 없습니다.</p>
                                                </div>
                                            ) : (
                                                schedules.slice(page * 3, (page + 1) * 3).map((schedule) => (
                                                    <div
                                                        key={schedule.id}
                                                        onClick={() => handleScheduleClick(schedule)}
                                                        className="group bg-white/60 backdrop-blur-md border border-white/80 rounded-[32px] p-5 hover:bg-white/95 hover:shadow-xl hover:border-white transition-all duration-300 cursor-pointer flex items-center gap-5"
                                                    >
                                                        <div className="w-36 shrink-0 flex flex-col items-center justify-center gap-1 border-r border-[#03346C]/10 pr-4">
                                                            <span className="text-sm font-bold text-[#5A8AB2]">
                                                                {format(new Date(schedule.date), 'MM.dd(EEE)', { locale: ko })}
                                                            </span>
                                                            <span className="text-lg font-bold text-[#03346C] whitespace-nowrap">
                                                                {schedule.startTime} - {schedule.endTime}
                                                            </span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${schedule.type === 'INDIVIDUAL'
                                                                    ? 'bg-blue-100/50 text-blue-700'
                                                                    : 'bg-indigo-100/50 text-indigo-700 border border-indigo-200/50'
                                                                    }`}>
                                                                    {schedule.type === 'INDIVIDUAL' ? '개인' : '집단'}
                                                                </span>
                                                                {schedule.type === 'INDIVIDUAL' && (
                                                                    <span className="px-2 py-0.5 bg-white border border-blue-100 rounded-md text-[10px] font-bold text-[#5A8AB2] shadow-sm">
                                                                        {getCategoryLabel(schedule.category)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h3 className="text-base font-bold text-[#1E293B] group-hover:text-[#03346C] transition-colors flex items-center gap-2">
                                                                {schedule.type === 'GROUP' ? (
                                                                    <div className="flex flex-col gap-1 min-w-0">
                                                                        <span className="truncate">{schedule.title}</span>
                                                                        <div className="inline-flex items-center gap-1.5 mt-0.5">
                                                                            <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAFBFC] border border-[#E7EAEF] text-[#03346C]">
                                                                                <Users className="w-3 h-3 text-[#03346C]/60" />
                                                                                <div className="flex items-baseline gap-0.5">
                                                                                    <span className="font-exhibit font-black text-xs">{schedule.currentParticipants || 0}</span>
                                                                                    <span className="text-[#5A8AB2]/40 text-[10px]">/</span>
                                                                                    <span className="font-bold text-[10px] text-[#5A8AB2]">{schedule.limit}</span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        {schedule.youthName} <span className="text-xs font-normal text-[#94A3B8]">내담자</span>
                                                                    </>
                                                                )}
                                                            </h3>
                                                        </div>
                                                        <ChevronRight className="w-5 h-5 text-[#5A8AB2] group-hover:text-[#03346C] transition-colors" />
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        {/* Pagination */}
                                        {schedules.length > 3 && (
                                            <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-white/20">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                                    disabled={page === 0}
                                                    className="rounded-full text-[#03346C] hover:bg-white/40 disabled:opacity-30"
                                                >
                                                    <ChevronLeft className="w-5 h-5" />
                                                </Button>
                                                <span className="text-sm font-bold text-[#03346C]">
                                                    {page + 1} <span className="text-[#5A8AB2] font-normal">/ {Math.ceil(schedules.length / 3)}</span>
                                                </span>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setPage(p => p + 1)}
                                                    disabled={page >= Math.ceil(schedules.length / 3) - 1}
                                                    className="rounded-full text-[#03346C] hover:bg-white/40 disabled:opacity-30"
                                                >
                                                    <ChevronRight className="w-5 h-5" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
