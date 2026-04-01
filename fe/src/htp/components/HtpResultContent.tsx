import type { HtpApiResponse, HtpImagePreviews } from '../types';

interface HtpResultContentProps {
    report: HtpApiResponse['psychological_report'];
    images: HtpImagePreviews;
}

export default function HtpResultContent({ report, images }: HtpResultContentProps) {
    // 문장을 구분 기호(. ! ?) 기준으로 나누고 빈 문자열을 제거하는 헬퍼 함수
    const splitSentences = (text: string) => {
        if (!text) return [];
        return text
            .split(/(?<=[.!?])\s+/)
            .map(s => s.trim())
            .filter(s => s.length > 0);
    };

    const resultItems = [
        {
            id: 'house',
            title: '집 (House)',
            emoji: '🏠',
            image: images.house,
            content: report.sections[0],
        },
        {
            id: 'tree',
            title: '나무 (Tree)',
            emoji: '🌳',
            image: images.tree,
            content: report.sections[1],
        },
        {
            id: 'person',
            title: '사람 (Person)',
            emoji: '👤',
            image: images.person,
            content: report.sections[2],
        },
    ];

    return (
        <div className="w-full max-w-6xl space-y-10 mx-auto px-4 md:px-0">

            {/* 1. 종합 요약 섹션 */}
            <section className="bg-white/85 backdrop-blur-2xl shadow-[0_20px_60px_rgba(3,52,108,0.1)] rounded-[40px] border border-white/60 p-8 md:p-12 relative overflow-hidden group hover:bg-white/95 transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#03346C] via-[#5A8AB2] to-[#03346C] opacity-80" />

                <h3 className="text-2xl md:text-3xl font-black text-[#03346C] mb-8 flex items-center gap-3">
                    <span className="text-3xl group-hover:rotate-12 transition-transform duration-300">📋</span> 종합 심리 분석 결과
                </h3>

                <div className="space-y-4">
                    {splitSentences(report.summary).map((sentence, idx) => (
                        <div key={idx} className="flex gap-3 items-start">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#5A8AB2] shrink-0" />
                            <p className="text-[#011E4F] leading-relaxed font-semibold text-lg md:text-xl">
                                {sentence}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 2. 상세 그림 분석 섹션 */}
            <div className="space-y-10">
                {resultItems.map((item) => (
                    <section
                        key={item.id}
                        className="bg-white/75 backdrop-blur-xl shadow-[0_15px_40px_rgba(3,52,108,0.08)] rounded-[40px] border border-white/60 overflow-hidden flex flex-col md:flex-row hover:shadow-[0_25px_50px_rgba(3,52,108,0.12)] transition-all duration-500 group min-h-[380px]"
                    >
                        {/* 이미지 영역 */}
                        <div className="w-full md:w-[30%] bg-[#03346C]/5 p-8 md:p-10 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/50 relative">
                            <div className="relative z-10 w-full aspect-square max-w-[240px] bg-white rounded-[32px] shadow-md border border-white/80 p-4 rotate-1 group-hover:rotate-0 transition-all duration-500 ease-out group-hover:scale-105">
                                {item.image ? (
                                    <img src={item.image} alt={item.title} className="w-full h-full object-contain rounded-2xl bg-gray-50" />
                                ) : (
                                    <div className="w-full h-full bg-gray-50 rounded-2xl flex flex-col items-center justify-center text-[#5A8AB2]">
                                        <span className="text-5xl mb-3">🖼️</span>
                                        <span className="font-bold">이미지 없음</span>
                                    </div>
                                )}
                            </div>
                            <h4 className="mt-8 text-2xl font-black text-[#03346C] flex items-center gap-2 z-10" style={{ fontFamily: "'Jua', sans-serif" }}>
                                <span>{item.emoji}</span> {item.title}
                            </h4>
                        </div>

                        {/* 텍스트 영역 - 문장별로 끊어서 출력 */}
                        <div className="w-full md:w-[70%] p-8 md:p-12 flex flex-col justify-center bg-white/30 group-hover:bg-white/50 transition-colors duration-500">
                            <div className="inline-flex items-center gap-2 mb-8">
                                <span className="h-8 w-1.5 bg-[#5A8AB2] rounded-full"></span>
                                <h4 className="text-xl md:text-2xl font-bold text-[#03346C]">
                                    {item.content?.subtitle || `${item.title} 해석`}
                                </h4>
                            </div>

                            <div className="space-y-6">
                                {splitSentences(item.content?.content || "분석 결과가 없습니다.").map((sentence, idx) => (
                                    <div key={idx} className="flex gap-4 items-start group/sentence">
                                        <div className="mt-2.5 w-2 h-2 rounded-full border-2 border-[#5A8AB2] group-hover/sentence:bg-[#5A8AB2] transition-colors shrink-0" />
                                        <p className="text-[#011E4F] leading-[1.7] text-base md:text-lg font-medium opacity-90 group-hover/sentence:opacity-100 transition-opacity">
                                            {sentence}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            {/* Disclaimer */}
            <div className="text-center pt-8 pb-12">
                <div className="inline-block px-8 py-4 rounded-3xl bg-[#03346C]/5 border border-[#03346C]/10 backdrop-blur-sm">
                    <p className="text-[#5A8AB2] text-sm md:text-base font-bold flex items-center justify-center gap-2">
                        <span className="text-lg">⚠️</span> {report.disclaimer}
                    </p>
                </div>
            </div>
        </div>
    );
}