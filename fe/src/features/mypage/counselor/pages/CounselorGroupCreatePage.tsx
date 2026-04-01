import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GroupCreateForm from '../components/GroupCreateForm';
import GroupPreviewCard from '../components/GroupPreviewCard';
import { createGroupCounseling } from '@/counseling/api/counselingApi';
import { getCounselorProfile } from '../api/mypageApi';
import type { GroupCreateData } from '@/types/counselor';
import type { CounselorInfoResponse } from '@/types/api';

export default function CounselorGroupCreatePage() {
    const navigate = useNavigate();
    const [counselorProfile, setCounselorProfile] = useState<CounselorInfoResponse | null>(null);
    const [formData, setFormData] = useState<GroupCreateData>({
        title: "",
        category: null,
        date: undefined,
        startTime: "",
        endTime: "",
        limit: 2,
    });

    useEffect(() => {
        const fetchCounselorProfile = async () => {
            try {
                const profile = await getCounselorProfile();
                setCounselorProfile(profile);
            } catch (error) {
                console.error('Failed to fetch counselor profile:', error);
            }
        };
        fetchCounselorProfile();
    }, []);

    const handleSubmit = async () => {
        try {
            await createGroupCounseling(formData);
            alert(`상담이 성공적으로 개설되었습니다.\n제목: ${formData.title}`);
            navigate('/counselor'); // 메인으로 이동
        } catch (error) {
            console.error('Failed to create group session:', error);
            alert('상담 개설에 실패했습니다.');
        }
    };

    return (
        <div className="relative w-full h-full">
            {/* Background Overlay for Glass Effect on top of Layout's BG */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md -z-10" />

            <main className="w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12 h-full overflow-y-auto custom-scrollbar flex items-center justify-center">
                <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-700">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-[#03346C]">집단 상담 개설</h1>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 items-start">
                        {/* Left: Form Area */}
                        <div className="lg:basis-[60%] w-full">
                            <GroupCreateForm
                                data={formData}
                                onChange={setFormData}
                                onSubmit={handleSubmit}
                            />
                        </div>

                        {/* Right: Preview Area */}
                        <div className="lg:basis-[40%] w-full flex flex-col gap-6">
                            <div className="bg-white/85 backdrop-blur-2xl border border-white/60 rounded-[40px] p-8 shadow-[0_20px_60px_0_rgba(31,38,135,0.15)] sticky top-8">
                                <div className="mb-6 text-center">
                                    <h2 className="text-xl font-bold text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>상담 미리보기</h2>
                                </div>

                                <GroupPreviewCard data={formData} counselorProfile={counselorProfile} />

                                <div className="mt-8 space-y-4">
                                    <div className="p-4 bg-white/50 rounded-2xl border border-white/60">
                                        <p className="text-xs text-[#03346C] font-bold flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                            안내사항
                                        </p>
                                        <p className="text-[11px] text-[#5A8AB2] mt-2 leading-relaxed font-medium">
                                            개설된 상담은 즉시 목록에 노출되며, 수정이 어려울 수 있습니다. 내용을 다시 한번 확인해주세요.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
