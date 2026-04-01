import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getHtpTestResultDetail } from '@/htp/api/htpApi';
import HtpResultContent from '@/htp/components/HtpResultContent';
import type { HtpApiResponse, HtpImagePreviews } from '@/htp/types';

export interface OtherResultDetail {
    id: number;
    date: string;
    type: string;
    summary: string;
    images?: string[];
    resultContent?: string;
}

interface OtherResultDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    result: OtherResultDetail | null;
}

export default function OtherResultDetailModal({
    isOpen,
    onClose,
    result,
}: OtherResultDetailModalProps) {
    // Stores the full API response structure
    const [detailData, setDetailData] = useState<HtpApiResponse | null>(null);
    const [images, setImages] = useState<HtpImagePreviews>({ house: null, tree: null, person: null });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchDetail = async () => {
            if (isOpen && result?.id) {
                try {
                    setIsLoading(true);
                    const data = await getHtpTestResultDetail(result.id);

                    const newImages: HtpImagePreviews = {
                        house: null,
                        tree: null,
                        person: null
                    };

                    // Map sections from image content for detailed view
                    const sections: { subtitle: string, content: string }[] = [];

                    // Backend returns 'images' array with { url, type, content }
                    const imageList = data.images || [];

                    if (Array.isArray(imageList)) {
                        imageList.forEach((img: any) => {
                            if (img.type === 'HOUSE') {
                                newImages.house = img.url;
                                if (img.content) sections.push({ subtitle: '🏠 집 그림 분석', content: img.content });
                            }
                            else if (img.type === 'TREE') {
                                newImages.tree = img.url;
                                if (img.content) sections.push({ subtitle: '🌳 나무 그림 분석', content: img.content });
                            }
                            else if (img.type === 'MAN' || img.type === 'WOMAN') {
                                newImages.person = img.url;
                                if (img.content) sections.push({ subtitle: '👤 사람 그림 분석', content: img.content });
                            }
                        });
                    }

                    setImages(newImages);

                    // Reconstruct HtpApiResponse structure from fetched data
                    const reconstructedReport = {
                        title: 'HTP 심리 분석 결과',
                        // Guide: "totalEvaluation" is the total psych evaluation text
                        // We map this to 'summary' so it appears prominently in the HtpResultContent
                        summary: data.totalEvaluation || data.result || '결과 내용이 없습니다.',
                        sections: sections,
                        advice: '', // API currently doesn't return advice separately, included in evaluation
                        disclaimer: '이 결과는 AI 분석에 기반하므로 참고용으로만 활용해주세요.'
                    };

                    setDetailData({
                        status: 'success',
                        // analysis_summary could store the raw detection result if needed, but UI mainly uses report.summary
                        analysis_summary: data.result || '',
                        psychological_report: reconstructedReport
                    });

                } catch (error) {
                    console.error('Failed to fetch detail:', error);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setDetailData(null);
                setImages({ house: null, tree: null, person: null });
            }
        };

        fetchDetail();
    }, [isOpen, result]);

    if (!isOpen || !result) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white shadow-[0_20px_60px_0_rgba(31,38,135,0.37)] border border-white/50 rounded-3xl w-full max-w-5xl overflow-hidden max-h-[90vh] flex flex-col">
                {/* 헤더 / 닫기 버튼 */}
                <div className="flex justify-between items-center p-6 border-b border-white/30">
                    <h2 className="text-xl font-bold text-[#03346C]">🎨 그림 심리 검사 결과</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/50 rounded-full transition-colors"
                        aria-label="닫기"
                    >
                        <X className="w-5 h-5 text-[#03346C]" />
                    </button>
                </div>

                {/* 컨텐츠 영역 */}
                <div className="flex-1 overflow-y-auto p-0 bg-gradient-to-br from-[#03346C]/5 to-[#5A8AB2]/5">
                    {isLoading ? (
                        <div className="h-64 flex items-center justify-center text-[#03346C] font-semibold">
                            데이터를 불러오는 중입니다...
                        </div>
                    ) : detailData ? (
                        <div className="p-6 flex justify-center">
                            <HtpResultContent
                                report={detailData.psychological_report}
                                images={images}
                            />
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-[#5A8AB2] font-semibold">
                            결과 정보를 찾을 수 없습니다.
                        </div>
                    )}
                </div>

                {/* 하단 닫기 버튼 */}
                <div className="p-4 border-t border-white/30 flex justify-end">
                    <Button
                        className="bg-[#03346C] hover:bg-[#0455A8] text-white rounded-full px-6 shadow-md"
                        onClick={onClose}
                    >
                        닫기
                    </Button>
                </div>
            </div>
        </div>
    );
}
