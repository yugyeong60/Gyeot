import { useState, useEffect } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import mainBg from '@/assets/main-bg.jpg';
import OtherResultDetailModal, { type OtherResultDetail } from '@/mypage/youth/components/OtherResultDetailModal';
import { getHtpTestResults } from '@/htp/api/htpApi';



export default function YouthOtherResultsPage() {
    const [results, setResults] = useState<OtherResultDetail[]>([]);

    // Restoring missing states
    const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedResult, setSelectedResult] = useState<OtherResultDetail | null>(null);

    useEffect(() => {
        const fetchResults = async () => {
            try {

                const data = await getHtpTestResults();

                // Map API response to UI model
                // Assuming backend returns list of { id, createdAt, result (summary) }
                // Adjust mapping based on actual response structure
                const mappedResults: OtherResultDetail[] = data.map((item: any) => ({
                    id: item.drawingTestId,
                    date: item.createdAt ? item.createdAt.split('T')[0] : '날짜 없음',
                    type: '그림 심리 검사', // Fixed type for now
                    summary: item.result || '결과 내용 없음',
                }));

                setResults(mappedResults);
            } catch (error) {
                console.error('Failed to load HTP results:', error);
            }
        };

        fetchResults();
    }, []);

    const sortedResults = [...results].sort((a, b) => {
        if (sortOrder === 'latest') {
            return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
        return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    const handleResultClick = (result: OtherResultDetail) => {
        setSelectedResult(result);
        setIsModalOpen(true);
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

                <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
                    {/* 헤더 영역 */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
                        <div>
                            <h1 className="text-3xl font-extrabold text-[#03346C] mb-2 drop-shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                그림 심리 검사 결과
                            </h1>
                            <p className="text-[#5A8AB2] font-medium">
                                지난 검사 결과를 다시 확인해보세요
                            </p>
                        </div>
                        <button
                            onClick={() => setSortOrder(sortOrder === 'latest' ? 'oldest' : 'latest')}
                            className="flex items-center gap-2 px-4 py-2 bg-white/75 backdrop-blur-md border border-white/80 rounded-2xl text-[#03346C] font-bold hover:bg-white transition-all shadow-sm text-sm"
                        >
                            {sortOrder === 'latest' ? '최신 순으로' : '오래된 순으로'} ▼
                        </button>
                    </div>

                    {/* 그림 검사 결과 리스트 */}
                    <div className="space-y-4">
                        {sortedResults.length > 0 ? (
                            sortedResults.map((result) => (
                                <button
                                    key={result.id}
                                    onClick={() => handleResultClick(result)}
                                    className="w-full text-left group"
                                >
                                    <div className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_0_rgba(31,38,135,0.15)] border border-white/80 rounded-[32px] p-6 hover:shadow-[0_25px_60px_0_rgba(31,38,135,0.2)] transition-all duration-300 transform group-hover:-translate-y-1">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#03346C] to-[#5A8AB2] flex items-center justify-center text-white shadow-md text-xl">
                                                    🎨
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[#03346C] font-black text-lg">{result.date}</span>
                                                        <span className="text-[#5A8AB2] text-xs font-bold bg-white/50 px-2 py-0.5 rounded-lg border border-white/60">
                                                            {result.type}
                                                        </span>
                                                    </div>
                                                    <p className="text-[#011E4F] font-medium text-sm line-clamp-1 opacity-80">
                                                        {result.summary}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center text-[#5A8AB2] group-hover:bg-[#03346C] group-hover:text-white transition-colors">
                                                ➜
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className="text-center py-20 bg-white/60 backdrop-blur-xl border border-white/50 rounded-[32px] shadow-sm">
                                <p className="text-[#03346C] font-bold text-lg">그림 검사 결과가 없습니다.</p>
                            </div>
                        )}
                    </div>
                </main>

                {/* 그림 검사 결과 상세 모달 */}
                <OtherResultDetailModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    result={selectedResult}
                />
            </div>
        </div>
    );
}
