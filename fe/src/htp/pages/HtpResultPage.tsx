import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AppHeader from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import type { HtpApiResponse, HtpImagePreviews } from '../types';
import HtpResultContent from '../components/HtpResultContent';
import mainBg from '@/assets/main-bg.jpg';
import { RotateCcw, Home, Save } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { saveHtpResult } from '../api/htpApi';
import { AlertModal } from '@/components/common';

export default function HtpResultPage() {
    const navigate = useNavigate();
    // Retrieve the analysis result passed via navigate state
    const location = useLocation();

    // Alert State
    const [alertConfig, setAlertConfig] = useState({
        isOpen: false,
        title: '',
        description: '',
        onConfirm: undefined as (() => void) | undefined
    });

    const showAlert = (title: string, description: string, onConfirm?: () => void) => {
        setAlertConfig({
            isOpen: true,
            title,
            description,
            onConfirm
        });
    };

    const closeAlert = () => {
        setAlertConfig(prev => ({ ...prev, isOpen: false }));
    };

    const result = location.state?.result as HtpApiResponse | undefined;
    const gender = location.state?.gender as 'MAN' | 'WOMAN' || 'MAN';

    const { user } = useAuthStore();

    const [images, setImages] = useState<HtpImagePreviews>({
        house: null,
        tree: null,
        person: null,
    });

    useEffect(() => {
        // sessionStorage에서 이미지 데이터 가져오기
        const storedImages = sessionStorage.getItem('htpImages');
        if (storedImages) {
            setImages(JSON.parse(storedImages));
        }

        // If no result is present (e.g. direct access), redirect to form
        if (!result) {
            showAlert('알림', '분석 결과가 없습니다. 다시 검사를 진행해주세요.', () => {
                navigate('/public/htp/form');
            });
        }
    }, [result, navigate]);

    const handleRetake = () => {
        // 이미지 데이터 초기화 후 인트로 페이지로 이동
        sessionStorage.removeItem('htpImages');
        navigate('/public/htp');
    };

    const handleFinish = () => {
        // 이미지 데이터 초기화 후 홈으로 이동
        sessionStorage.removeItem('htpImages');
        navigate('/');
    };

    const handleSave = async () => {
        if (!images.house || !images.tree || !images.person || !result) {
            showAlert('오류', '저장할 데이터가 부족합니다.');
            return;
        }

        try {
            // Helper to convert dataURL to File
            const base64ToFile = async (url: string, filename: string) => {
                const res = await fetch(url);
                const blob = await res.blob();
                return new File([blob], filename, { type: 'image/jpeg' });
            };

            const houseFile = await base64ToFile(images.house, 'house.jpg');
            const treeFile = await base64ToFile(images.tree, 'tree.jpg');
            const personFile = await base64ToFile(images.person, 'person.jpg');

            await saveHtpResult(
                houseFile,
                treeFile,
                personFile,
                result.psychological_report.summary,
                result.psychological_report.advice,
                gender,
                [
                    result.psychological_report.sections[0].content,
                    result.psychological_report.sections[1].content,
                    result.psychological_report.sections[2].content
                ]
            );
            showAlert('저장 완료', '검사 결과가 성공적으로 저장되었습니다.', () => {
                handleFinish();
            });
        } catch (e) {
            console.error(e);
            showAlert('저장 실패', '저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        }
    };


    if (!result) return null;

    const { psychological_report } = result;

    // Construct display report to match the "Detail View" layout
    // Add emojis to section subtitles to match the detailed modal style
    const sectionsWithEmojis = psychological_report.sections.slice(0, 3).map((section, index) => {
        let emoji = '';
        if (index === 0) emoji = '🏠 '; // House
        if (index === 1) emoji = '🌳 '; // Tree
        if (index === 2) emoji = '👤 '; // Person
        return {
            ...section,
            subtitle: `${emoji}${section.subtitle}`
        };
    });

    const displayReport = {
        ...psychological_report,
        summary: psychological_report.sections[3]?.content || psychological_report.summary,
        sections: sectionsWithEmojis
    };

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})` }}
            />

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />

            <div className="relative flex flex-col min-h-screen z-10 w-full">
                <AppHeader />

                {/* 메인 콘텐츠 */}
                <main className="flex-1 flex flex-col items-center px-4 md:px-12 py-8 overflow-y-auto w-full">
                    <div className="w-full max-w-[90rem] space-y-8 animate-fade-in-up pb-20">

                        {/* Title Section */}
                        <div className="text-center pt-4">
                            <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03346C] via-[#0455A8] to-[#5A8AB2]">
                                    검사 결과
                                </span>
                            </h1>
                        </div>

                        {/* 결과 컨텐츠 - 컴포넌트 재사용 */}
                        <HtpResultContent
                            report={displayReport}
                            images={images}
                        />

                        {/* 버튼 영역 */}
                        <div className="flex justify-center gap-6 mt-8">
                            <Button
                                onClick={handleRetake}
                                className="px-8 py-6 rounded-full border-2 border-[#5A8AB2] text-[#5A8AB2] bg-white/50 hover:bg-[#5A8AB2]/10 hover:text-[#03346C] transition-all text-lg font-semibold shadow-sm backdrop-blur-sm"
                            >
                                <RotateCcw size={20} className="mr-2" /> 재검사
                            </Button>

                            {/* 저장 버튼 (로그인한 사용자만 표시) */}
                            {user && (
                                <Button
                                    onClick={handleSave}
                                    className="px-8 py-6 rounded-full bg-[#5A8AB2] hover:bg-[#0455A8] text-white transition-all text-lg font-bold shadow-md hover:shadow-lg hover:-translate-y-1"
                                >
                                    <Save size={20} className="mr-2" /> 결과 저장하기
                                </Button>
                            )}

                            <Button
                                onClick={handleFinish}
                                className="px-8 py-6 rounded-full border-2 border-[#03346C] text-[#03346C] bg-white/50 hover:bg-[#03346C]/10 transition-all text-lg font-semibold shadow-sm backdrop-blur-sm"
                            >
                                <Home size={20} className="mr-2" /> 종료하기
                            </Button>

                        </div>
                    </div>
                </main>
            </div>

            <AlertModal
                isOpen={alertConfig.isOpen}
                onClose={closeAlert}
                title={alertConfig.title}
                description={alertConfig.description}
                onConfirm={alertConfig.onConfirm}
            />
        </div>
    );
}
