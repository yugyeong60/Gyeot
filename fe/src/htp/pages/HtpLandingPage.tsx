// HTP 분석 중 로딩 페이지
import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import mainBg from '@/assets/main-bg.jpg';
import gomgomVideo from '@/assets/gomgomvideo.mp4';

export default function HtpLandingPage() {
    const navigate = useNavigate();
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video = videoRef.current;
        if (video) {
            // 비디오 재생 시작
            video.play().catch((error) => {
                console.error('Video play error:', error);
                // 비디오 재생 실패 시 3초 후 결과 페이지로 이동
                setTimeout(() => {
                    navigate('/public/htp/result');
                }, 3000);
            });
        }
    }, [navigate]);

    const handleVideoEnd = () => {
        // 비디오 재생 완료 시 결과 페이지로 이동
        navigate('/youth/art-therapy/result');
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

            <main className="relative flex-1 flex flex-col items-center justify-center z-10 p-4">
                {/* 비디오 컨테이너 */}
                <div className="w-full max-w-2xl">
                    <div className="bg-white/80 backdrop-blur-2xl p-12 rounded-[40px] shadow-[0_20px_60px_0_rgba(31,38,135,0.15)] flex flex-col items-center border border-white/60">
                        {/* 비디오 */}
                        <div className="w-64 h-64 rounded-full overflow-hidden mb-8 border-4 border-white/80 shadow-inner">
                            <video
                                ref={videoRef}
                                src={gomgomVideo}
                                onEnded={handleVideoEnd}
                                className="w-full h-full object-cover"
                                muted
                                playsInline
                                aria-label="분석 중 애니메이션"
                            />
                        </div>

                        {/* 로딩 텍스트 */}
                        <div className="text-center space-y-4">
                            <h2 className="text-3xl font-black text-[#03346C]" style={{ fontFamily: "'Jua', sans-serif" }}>
                                그림을 분석하고 있어요
                            </h2>
                            <p className="text-[#5A8AB2] font-bold text-lg">
                                잠시만 기다려주세요...
                            </p>

                            {/* 로딩 애니메이션 */}
                            <div className="flex justify-center gap-3 pt-4">
                                <div className="w-3.5 h-3.5 bg-[#03346C] rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-3.5 h-3.5 bg-[#5A8AB2] rounded-full animate-bounce shadow-sm" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-3.5 h-3.5 bg-[#03346C] rounded-full animate-bounce shadow-sm" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
