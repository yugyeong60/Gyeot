// NL_D_10 HTP 그림 업로드 페이지 (각지게 스타일 적용 + 기존 동작 유지)
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { analyzeHtpImages } from '../api/htpApi';
import { compressImage } from '@/utils/imageUtils';
import mainBg from '@/assets/main-bg.jpg';
import { Upload, X, Check, ArrowLeft, Send } from 'lucide-react';

interface ImageUpload {
    file: File | null;
    preview: string | null;
}

export default function HtpFormPage() {
    const navigate = useNavigate();
    const [houseImage, setHouseImage] = useState<ImageUpload>({ file: null, preview: null });
    const [treeImage, setTreeImage] = useState<ImageUpload>({ file: null, preview: null });
    const [personImage, setPersonImage] = useState<ImageUpload>({ file: null, preview: null });
    const [personGender, setPersonGender] = useState<'MAN' | 'WOMAN'>('MAN');
    const [isLoading, setIsLoading] = useState(false);

    const houseInputRef = useRef<HTMLInputElement>(null);
    const treeInputRef = useRef<HTMLInputElement>(null);
    const personInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        setter: React.Dispatch<React.SetStateAction<ImageUpload>>
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            const preview = URL.createObjectURL(file);
            setter({ file, preview });
        }
    };

    const handleDrop = (
        e: React.DragEvent<HTMLDivElement>,
        setter: React.Dispatch<React.SetStateAction<ImageUpload>>
    ) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const preview = URL.createObjectURL(file);
            setter({ file, preview });
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleAnalyze = async () => {
        if (!houseImage.file || !treeImage.file || !personImage.file) {
            alert('모든 그림을 업로드해주세요.');
            return;
        }

        setIsLoading(true);

        const htpImages = {
            house: houseImage.preview,
            tree: treeImage.preview,
            person: personImage.preview,
        };
        sessionStorage.setItem('htpImages', JSON.stringify(htpImages));

        try {
            // Compress images before sending
            const compressedHouse = await compressImage(houseImage.file);
            const compressedTree = await compressImage(treeImage.file);
            const compressedPerson = await compressImage(personImage.file);

            const response = await analyzeHtpImages(
                compressedHouse,
                compressedTree,
                compressedPerson,
                personGender
            );

            navigate('/public/htp/result', {
                state: {
                    result: response,
                    gender: personGender,
                },
            });
        } catch (error) {
            console.error('Analysis failed:', error);
            alert('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
        } finally {
            setIsLoading(false);
        }
    };

    const isAllUploaded = Boolean(houseImage.file && treeImage.file && personImage.file);

    // Loading Screen Overlay
    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md">
                <div className="bg-white/90 backdrop-blur-2xl p-12 rounded-[48px] shadow-[0_30px_70px_0_rgba(31,38,135,0.3)] flex flex-col items-center gap-6 border border-white/60">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#03346C] border-t-transparent shadow-sm"></div>
                    <div className="text-center">
                        <p className="text-[#03346C] text-2xl font-black mb-2" style={{ fontFamily: "'Jua', sans-serif" }}>그림을 분석하고 있습니다...</p>
                        <p className="text-[#5A8AB2] text-base font-bold">잠시만 기다려주세요 (약 10-20초 소요)</p>
                    </div>
                </div>
            </div>
        );
    }

    const renderUploadSection = (
        label: string,
        emoji: string,
        imageState: ImageUpload,
        setter: React.Dispatch<React.SetStateAction<ImageUpload>>,
        inputRef: React.RefObject<HTMLInputElement | null>
    ) => (
        // ✅ 각지게: rounded-[48px] -> rounded-2xl / 그림 카드 그림자도 살짝 덜 둥글게
        <div className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_rgba(31,38,135,0.12)] rounded-2xl border border-white/80 p-6 flex flex-col gap-4 relative overflow-hidden group hover:bg-white/85 transition-all duration-300 aspect-square">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-[#03346C] flex items-center gap-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                    <span className="text-2xl drop-shadow-sm">{emoji}</span>
                    Q. {label}
                </h2>
                {imageState.preview && (
                    <div className="bg-[#5A8AB2]/20 p-1 rounded-full">
                        <Check className="text-[#5A8AB2]" size={16} />
                    </div>
                )}
            </div>

            <div
                className={`
          flex-1 relative rounded-xl border-2 border-dashed transition-all duration-300
          flex flex-col items-center justify-center p-4 w-full overflow-hidden min-h-0
          ${imageState.preview
                        ? 'border-transparent bg-white/30'
                        : 'border-[#5A8AB2]/40 bg-[#5A8AB2]/5 hover:bg-[#5A8AB2]/10 hover:border-[#5A8AB2]/60 cursor-pointer'
                    }
        `}
                onDrop={(e) => handleDrop(e, setter)}
                onDragOver={handleDragOver}
                onClick={() => !imageState.preview && inputRef.current?.click()}
            >
                {imageState.preview ? (
                    <div className="relative w-full h-full group/preview flex items-center justify-center overflow-hidden">
                        {/* ✅ 미리보기도 각지게 유지: rounded-xl */}
                        <img src={imageState.preview} alt={`${label} 미리보기`} className="w-full h-full object-cover rounded-xl shadow-sm" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200 rounded-xl flex items-center justify-center">
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setter({ file: null, preview: null });
                                }}
                                className="rounded-full shadow-lg"
                            >
                                <X size={16} className="mr-1" /> 삭제
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center gap-3">
                        {/* ✅ 아이콘 배지는 둥글게 유지(포인트) */}
                        <div className="w-12 h-12 rounded-full bg-[#5A8AB2]/20 flex items-center justify-center text-[#03346C]">
                            <Upload size={24} />
                        </div>
                        <div>
                            <p className="text-[#03346C] font-semibold text-sm">클릭하여 업로드</p>
                            <p className="text-[#5A8AB2] text-xs mt-1">또는 파일을 여기로 드래그</p>
                        </div>
                    </div>
                )}

                <input ref={inputRef} type="file" accept="image/*" onChange={(e) => handleFileChange(e, setter)} className="hidden" />
            </div>
        </div>
    );

    return (
        <div className="h-dvh w-full flex flex-col relative overflow-hidden">
            {/* Background fixed */}
            <div className="fixed inset-0 -z-20">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105" style={{ backgroundImage: `url(${mainBg})` }} />
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
            </div>

            {/* Header */}
            <div className="z-50 shrink-0">
                <AppHeader />
            </div>

            {/* ✅ main only scroll + 가운데 정렬 (기존 유지) */}
            <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar px-4 md:px-12 py-8">
                <div className="min-h-full w-full flex items-center justify-center">
                    <div className="w-full max-w-6xl mx-auto space-y-12 animate-fade-in-up pb-20">
                        {/* Title Section */}
                        <div className="text-center pt-2">
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03346C] via-[#0455A8] to-[#5A8AB2] drop-shadow-sm">
                                    그림 업로드
                                </span>
                                <span className="block text-2xl md:text-3xl mt-2 text-[#5A8AB2]/90 font-bold">Step 01</span>
                            </h1>
                            <p className="text-[#011E4F]/70 text-base md:text-lg font-medium max-w-2xl mx-auto">
                                집, 나무, 사람 그림을 순서대로 업로드해주세요
                            </p>
                        </div>

                        {/* Upload & Gender Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {renderUploadSection('집 (House)', '🏠', houseImage, setHouseImage, houseInputRef)}
                            {renderUploadSection('나무 (Tree)', '🌳', treeImage, setTreeImage, treeInputRef)}
                            {renderUploadSection('사람 (Person)', '👤', personImage, setPersonImage, personInputRef)}

                            {/* Gender Selection Card */}
                            <div className="bg-white/75 backdrop-blur-2xl shadow-[0_20px_50px_rgba(31,38,135,0.12)] rounded-2xl border border-white/80 p-6 flex flex-col gap-4 relative overflow-hidden group hover:bg-white/85 transition-all duration-300 aspect-square">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-[#03346C] flex items-center gap-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                                        <span className="text-2xl drop-shadow-sm">🚻</span>
                                        Q. 성별
                                    </h2>
                                    <div className="bg-[#5A8AB2]/20 p-1 rounded-full">
                                        <Check className="text-[#5A8AB2]" size={16} />
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-row items-stretch justify-between gap-3 p-2">
                                    {[
                                        { value: 'MAN', label: '남성', icon: '‍♂️' },
                                        { value: 'WOMAN', label: '여성', icon: '‍♀️' },
                                    ].map((option) => (
                                        <label
                                            key={option.value}
                                            className={`
                        flex-1 flex flex-col items-center justify-center gap-2 p-2 rounded-xl cursor-pointer transition-all duration-300 border-2
                        ${personGender === option.value
                                                    ? 'bg-[#03346C] text-white border-[#03346C] shadow-md scale-[1.03] z-10'
                                                    : 'bg-white/30 text-[#011E4F] border-transparent hover:bg-white/50 hover:border-[#5A8AB2]/30'
                                                }
                      `}
                                        >
                                            <div className="text-3xl">{option.icon}</div>
                                            <span className="font-bold text-lg">{option.label}</span>
                                            <input
                                                type="radio"
                                                name="gender"
                                                value={option.value}
                                                checked={personGender === option.value}
                                                onChange={(e) => setPersonGender(e.target.value as 'MAN' | 'WOMAN')}
                                                className="hidden"
                                            />
                                            <div
                                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${personGender === option.value ? 'border-white' : 'border-[#5A8AB2]'
                                                    }`}
                                            >
                                                {personGender === option.value && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-center gap-6 mt-12">
                            <Button
                                onClick={() => navigate('/public/htp')}
                                className="px-12 py-7 rounded-2xl border-2 border-[#5A8AB2] text-[#5A8AB2] bg-white/50 hover:bg-[#5A8AB2]/10 hover:text-[#03346C] transition-all text-xl font-bold shadow-sm backdrop-blur-sm"
                            >
                                <ArrowLeft size={24} className="mr-2" /> 이전 단계
                            </Button>

                            <Button
                                onClick={handleAnalyze}
                                disabled={!isAllUploaded}
                                className={`
                  relative overflow-hidden px-20 py-7 rounded-2xl text-white text-2xl font-black shadow-lg transition-all duration-300
                  ${isAllUploaded
                                        ? 'bg-[#03346C] hover:bg-[#0455A8] shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] hover:-translate-y-1'
                                        : 'bg-gray-400 cursor-not-allowed opacity-70'
                                    }
                `}
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                <span className="flex items-center gap-2 z-10 relative">
                                    분석 시작하기 <Send size={24} />
                                </span>
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
