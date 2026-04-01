import { useState, useEffect } from 'react';
import chatbotLogo from '@/assets/logo2.png';
import ChatbotModal from './ChatbotModal';
import { useAuthAdapter } from '@/hooks/useAuthAdapter';

export default function ChatbotLauncher() {
    const { role } = useAuthAdapter();
    const [isOpen, setIsOpen] = useState(false);
    const [isHighlighted, setIsHighlighted] = useState(false);

    // 커스텀 이벤트 리스너 - AI 상담 버튼 클릭 시 하이라이트
    useEffect(() => {
        const handleHighlight = () => {
            setIsHighlighted(true);
            setTimeout(() => {
                setIsHighlighted(false);
            }, 3000);
        };

        const handleOpen = () => {
            setIsOpen(true);
        };

        window.addEventListener('highlightChatbot', handleHighlight);
        window.addEventListener('openChatbot', handleOpen);
        return () => {
            window.removeEventListener('highlightChatbot', handleHighlight);
            window.removeEventListener('openChatbot', handleOpen);
        };
    }, []);

    if (role !== 'YOUTH') return null;

    return (
        <>
            {/* 챗봇 아이콘 버튼 - 우하단 고정 */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg transition-all duration-300 z-50 overflow-hidden border-2 border-white/50
                    ${isHighlighted
                        ? 'animate-pulse scale-125 shadow-2xl ring-4 ring-yellow-400 ring-opacity-75'
                        : 'hover:shadow-xl hover:scale-110'
                    }`}
                aria-label="AI 챗봇 열기"
            >
                <img
                    src={chatbotLogo}
                    alt="AI 챗봇"
                    className={`w-full h-full object-cover ${isHighlighted ? 'brightness-110' : ''}`}
                />
                {/* 반짝이는 효과 오버레이 */}
                {isHighlighted && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                )}
            </button>

            {/* 챗봇 모달 */}
            {isOpen && (
                <ChatbotModal onClose={() => setIsOpen(false)} />
            )}
        </>
    );
}
