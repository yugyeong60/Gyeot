import { useSearchParams } from 'react-router-dom';
import ApplyResultModal from '@/counseling/components/ApplyResultModal';
import mainBg from '@/assets/main-bg.jpg';
import AppHeader from '@/components/layout/AppHeader';

export default function ApplyResultPage() {
    const [searchParams] = useSearchParams();

    const resultData = {
        date: searchParams.get('date') || '',
        time: searchParams.get('time') || '',
        counselor: searchParams.get('counselor') || '',
        note: searchParams.get('note') || '',
        type: searchParams.get('type') || '개인 상담',
    };

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />

            <div className="relative flex flex-col min-h-screen z-10 w-full">
                <AppHeader />
                <div className="flex-1 flex items-center justify-center">
                    {/* The modal is always open on this page */}
                    <ApplyResultModal
                        isOpen={true}
                        onClose={() => { }} // No-op as this is a result page
                        data={resultData}
                    />
                </div>
            </div>
        </div>
    );
}
