import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from 'date-fns';
import { getProfile, getDetailedSchedule, updateProfile } from "@/features/mypage/api/mypageApi";
import { getConfirmedSchedules } from "@/features/mypage/counselor/api/mypageApi";
import type { Profile, ScheduleItem, Schedule } from "@/types/counselor";
import { Camera, User } from 'lucide-react';
import WeeklyScheduleList from "@/features/mypage/counselor/components/WeeklyScheduleList";
import ScheduleTable from "@/features/mypage/counselor/components/ScheduleTable";
import mainBg from '@/assets/main-bg.jpg';
import { ScheduleCalendar } from '@/components/common';
import { Skeleton } from "@/components/ui/skeleton";

export default function CounselorMyPage() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [weeklySchedules, setWeeklySchedules] = useState<ScheduleItem[]>([]);
    const [detailedSchedules, setDetailedSchedules] = useState<ScheduleItem[]>([]);
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false); // 저장 로딩 상태

    // 카드 플립 상태
    const [isFlipped, setIsFlipped] = useState(false);
    const [editNickname, setEditNickname] = useState('');
    const [editQualification, setEditQualification] = useState('');

    // 이미지 파일 상태
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                // Fetch basic data
                const p = await getProfile();
                const fetchedSchedules = await getConfirmedSchedules();

                const allSchedules = fetchedSchedules;

                // WeeklyScheduleList takes `schedules={weeklySchedules}`.
                const w: ScheduleItem[] = allSchedules.map(s => ({
                    id: s.id,
                    date: s.date,
                    time: s.time,
                    type: s.type === 'INDIVIDUAL' ? '개인' : '집단',
                    title: s.title || s.category || '상담',
                    limit: s.limit,
                    currentParticipants: s.currentParticipants,
                    category: s.category || undefined
                }));

                const d = await getDetailedSchedule(date || undefined); // Use correct API

                setProfile(p);
                setSchedules(allSchedules);
                setWeeklySchedules(w);
                setDetailedSchedules(d);
                setEditNickname(p.nickname || '');
                setEditQualification(p.qualificationCode || '');
            } catch (error) {
                console.error("Failed to fetch initial data:", error);
            } finally {
                // 최소 로딩 시간 보장 (스켈레톤 확인용) - 실제 배포시는 제거 가능
                // setTimeout(() => setIsLoading(false), 500);
                setIsLoading(false);
            }
        };
        fetchData();
    }, [date]);

    const handleEditClick = () => {
        if (profile) {
            setEditNickname(profile.nickname || '');
            setEditQualification(profile.qualificationCode || '');
        }
        setIsFlipped(true);
    };

    const handleCancel = () => {
        setIsFlipped(false);
        setSelectedFile(null);
        setPreviewUrl(null);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const handleSave = async () => {
        if (!profile) return;

        setIsSaving(true);
        try {
            // API 호출 (multipart/form-data)
            await updateProfile({
                ...profile,
                nickname: editNickname,
                qualificationCode: editQualification
            }, selectedFile || undefined);

            // 데이터 다시 불러오기 (이미지 URL 등이 갱신됨)
            const p = await getProfile();
            setProfile(p);

            setIsFlipped(false);
            setSelectedFile(null);
            setPreviewUrl(null);
            alert('프로필이 수정되었습니다.');
        } catch (error) {
            console.error('Failed to update profile', error);
            alert('프로필 수정 중 오류가 발생했습니다.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading || !profile) {
        return (
            <div className="relative w-full min-h-screen">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 -z-10 fixed" style={{ backgroundImage: `url(${mainBg})` }} />
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-blue-50/30 to-indigo-50/40 backdrop-blur-xl -z-10 fixed" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-700">
                    {/* Header Skeleton */}
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-10 w-48 bg-[#E7EAEF]" />
                        <Skeleton className="h-5 w-96 bg-[#E7EAEF]" />
                    </div>

                    {/* Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                        {/* Profile Skeleton */}
                        <div className="lg:col-span-3 h-[520px]">
                            <Skeleton className="h-full w-full rounded-[32px] bg-[#E7EAEF]" />
                        </div>
                        {/* Calendar Skeleton */}
                        <div className="lg:col-span-5 h-[520px]">
                            <Skeleton className="h-full w-full rounded-[40px] bg-[#E7EAEF]" />
                        </div>
                        {/* List Skeleton */}
                        <div className="lg:col-span-4 h-[520px]">
                            <Skeleton className="h-full w-full rounded-[32px] bg-[#E7EAEF]" />
                        </div>
                    </div>

                    {/* Bottom Table Skeleton */}
                    <Skeleton className="h-64 w-full rounded-[32px] bg-[#E7EAEF]" />
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            {/* Background */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 -z-10"
                style={{ backgroundImage: `url(${mainBg})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md -z-10" />

            <main className="w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12 h-full overflow-y-auto custom-scrollbar">
                <div className="relative max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">


                    {/* Top Section Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                        {/* 1. Profile Section - Left - Card Flip */}
                        <div className="lg:col-span-3 flip-card h-[520px]">
                            <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
                                {/* Front - Profile View */}
                                <div className="flip-card-front">
                                    <Card className="h-full flex flex-col p-8 bg-white/80 backdrop-blur-sm border border-white/30 rounded-[32px] shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.15)] items-center justify-center text-center">
                                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#03346C] to-[#5A8AB2] flex items-center justify-center text-white text-4xl font-black mb-4 shadow-xl border-4 border-white/40 overflow-hidden">
                                            {profile.imageUrl ? (
                                                <img src={profile.imageUrl} alt={profile.name} className="w-full h-full object-cover" />
                                            ) : (
                                                profile.name.charAt(0)
                                            )}
                                        </div>
                                        <h2 className="text-[#03346C] font-black text-3xl mb-2">{profile.name}</h2>
                                        <p className="text-[#5A8AB2] text-sm font-semibold mb-8 bg-white/40 px-4 py-1.5 rounded-full border border-white/20 shadow-sm">
                                            전문 상담사
                                        </p>
                                        <Button
                                            variant="outline"
                                            className="rounded-full border-[#5A8AB2] text-[#5A8AB2] hover:bg-[#5A8AB2] hover:text-white transition-all shadow-sm px-10 h-11 font-bold"
                                            onClick={handleEditClick}
                                        >
                                            프로필 수정
                                        </Button>
                                    </Card>
                                </div>

                                {/* Back - Profile Edit */}
                                <div className="flip-card-back">
                                    <Card className="h-full flex flex-col p-7 bg-[#03346C]/95 backdrop-blur-3xl border border-white/20 rounded-[32px] shadow-2xl text-white">
                                        <h3 className="text-[#FFFFFF] font-bold text-lg mb-4 text-center">프로필 수정</h3>

                                        <div className="flex-1 space-y-4 px-1">
                                            {/* 이미지 업로드 영역 */}
                                            <div className="flex flex-col items-center mb-6 pt-1">
                                                <div
                                                    className="relative w-24 h-24 rounded-full bg-white/10 border-2 border-white/20 overflow-hidden cursor-pointer group hover:border-white/40 transition-all shadow-inner"
                                                    onClick={() => document.getElementById('profile-image-upload')?.click()}
                                                >
                                                    {previewUrl || (profile.imageUrl && !profile.imageUrl.includes('github.com/shadcn.png')) ? (
                                                        <img
                                                            src={previewUrl || profile.imageUrl}
                                                            alt="Profile Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-white/5">
                                                            <User className="w-10 h-10 text-white/30" />
                                                        </div>
                                                    )}
                                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Camera className="w-6 h-6 text-white" />
                                                    </div>
                                                </div>
                                                <input
                                                    id="profile-image-upload"
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                />
                                                <p className="text-[10px] text-white/40 mt-2 font-medium">이미지 클릭하여 변경</p>
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-bold text-white/80 mb-1.5 ml-1">닉네임</label>
                                                <input
                                                    type="text"
                                                    value={editNickname}
                                                    onChange={(e) => setEditNickname(e.target.value)}
                                                    className="w-full px-4 py-2.5 bg-white/15 border border-white/20 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all shadow-sm"
                                                    placeholder="닉네임"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-bold text-white/80 mb-1.5 ml-1">자격증 코드</label>
                                                <input
                                                    type="text"
                                                    value={editQualification}
                                                    onChange={(e) => setEditQualification(e.target.value)}
                                                    className="w-full px-4 py-2.5 bg-white/15 border border-white/20 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all font-medium shadow-sm"
                                                    placeholder="자격증"
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-white/10">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleCancel}
                                                className="text-xs text-white/60 hover:text-white hover:bg-white/10 px-4 h-9"
                                            >
                                                취소
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={handleSave}
                                                className="text-xs bg-white text-[#03346C] hover:bg-white/90 rounded-full px-6 h-9 font-bold shadow-md"
                                                disabled={isSaving}
                                            >
                                                {isSaving ? '저장 중' : '저장'}
                                            </Button>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        </div>

                        {/* 2. Calendar Section - Center (Compact Mode) */}
                        <Card className="lg:col-span-5 bg-white/85 backdrop-blur-2xl border border-white/60 rounded-[40px] shadow-[0_20px_60px_0_rgba(31,38,135,0.15)] p-4 overflow-hidden h-[520px] flex items-center justify-center">
                            <ScheduleCalendar
                                selectedDate={undefined}
                                onDateSelect={(d) => {
                                    setDate(d);
                                    if (d) {
                                        navigate(`/counselor/schedule?date=${format(d, 'yyyy-MM-dd')}`);
                                    }
                                }}
                                scheduledDates={schedules.map(s => new Date(s.date))}
                                className="h-full w-auto aspect-square shadow-none border-0 bg-transparent p-0 flex items-center justify-center"
                                compact={true}
                            />
                        </Card>

                        {/* 3. Weekly Schedule - Right */}
                        <div className="lg:col-span-4 h-[520px]">
                            <WeeklyScheduleList schedules={weeklySchedules} />
                        </div>
                    </div>

                    {/* Bottom Section: Detailed Schedule Table (Split View) */}
                    <div className="animate-in slide-in-from-bottom-4 duration-1000 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Individual Counseling Column */}
                        <Card className="bg-white/80 backdrop-blur-sm border border-white/30 rounded-[32px] shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] p-8">
                            <ScheduleTable
                                schedules={detailedSchedules.filter(s => s.type === '개인')}
                                title="개인 상담 일정"
                                subTitle="Individual Counseling"
                            />
                        </Card>

                        {/* Group Counseling Column */}
                        <Card className="bg-white/80 backdrop-blur-sm border border-white/30 rounded-[32px] shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] p-8">
                            <ScheduleTable
                                schedules={detailedSchedules.filter(s => s.type === '집단')}
                                title="집단 상담 일정"
                                subTitle="Group Counseling"
                            />
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
