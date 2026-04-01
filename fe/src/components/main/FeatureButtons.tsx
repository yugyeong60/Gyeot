import { useNavigate } from 'react-router-dom';
import { useAuthAdapter } from '@/hooks/useAuthAdapter';
import { Palette, Bot, MessageCircle, Users } from 'lucide-react';

interface FeatureButton {
    id: number;
    title: string;
    description: string;
    href: string;
    isProtected?: boolean;
    icon: React.ReactNode;
}

const featureButtons: FeatureButton[] = [
    {
        id: 1,
        title: '그림 심리 검사',
        description: '그림을 그리면 AI가 분석해서 내 마음 상태를 알려드려요.',
        href: '/public/htp',
        icon: (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#D1E9E3] to-[#A8D5BA] flex items-center justify-center shadow-inner border border-white/20">
                <Palette className="w-6 h-6 md:w-7 md:h-7 text-[#2D5A4C]" />
            </div>
        ),
    },
    {
        id: 2,
        title: 'AI 상담',
        description: '24시간 언제든지 AI 상담사와 대화할 수 있어요.',
        href: '#',
        icon: (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#E1E7F5] to-[#C2CFE9] flex items-center justify-center shadow-inner border border-white/20">
                <Bot className="w-6 h-6 md:w-7 md:h-7 text-[#2D3E5A]" />
            </div>
        ),
    },
    {
        id: 3,
        title: '개인 상담',
        description: '전문 상담사와 1:1로 깊이 있는 상담을 진행해요.',
        href: '/youth/counseling/private',
        isProtected: true,
        icon: (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#DCEFEF] to-[#B8DFDF] flex items-center justify-center shadow-inner border border-white/20">
                <MessageCircle className="w-6 h-6 md:w-7 md:h-7 text-[#2D5A5A]" />
            </div>
        ),
    },
    {
        id: 4,
        title: '집단 상담',
        description: '비슷한 고민을 가진 친구들과 함께 이야기해요.',
        href: '/youth/counseling/group',
        isProtected: true,
        icon: (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#F5E6D3] to-[#E9D5B8] flex items-center justify-center shadow-inner border border-white/20">
                <Users className="w-6 h-6 md:w-7 md:h-7 text-[#5A462D]" />
            </div>
        ),
    },
];

export default function FeatureButtons() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthAdapter();

    const handleButtonClick = (e: React.MouseEvent, button: FeatureButton) => {
        if (button.title === 'AI 상담') {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('openChatbot'));
            return;
        }

        if (!isAuthenticated && button.isProtected) {
            e.preventDefault();
            alert('로그인이 필요한 서비스입니다.');
            navigate('/auth/login');
            return;
        }
    };

    return (
        <div className="w-full py-4 md:py-6 overflow-x-hidden flex justify-start">
            {/* 다가오는 카드(UpcomingSessions)와 완벽히 동일한 색상, 투명도, 블러 적용 */}
            <div className="inline-flex bg-white/80 backdrop-blur-3xl rounded-r-[50px] p-5 md:p-8 items-center gap-8 md:gap-14 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] border-y border-r border-white/60">
                {/* 제목 영역 */}
                <div className="flex-shrink-0 text-left px-4 md:pl-6">
                    <h2
                        className="text-lg md:text-2xl font-black text-[#03346C] leading-tight mb-1"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        고민이 있다면 <br className="hidden md:block" />
                        <span className="text-[#3D7EFF]">언제든 찾아오세요!</span>
                    </h2>
                    <p className="text-[#5A8AB2] text-[10px] md:text-xs font-bold uppercase tracking-wider">
                        Your Trusted Partners
                    </p>
                </div>

                {/* 버튼 영역 */}
                <div className="flex items-center justify-start gap-6 md:gap-10 overflow-x-auto scrollbar-hide py-2 pr-6 border-l border-[#03346C]/10 pl-8">
                    {featureButtons.map((button) => (
                        <a
                            key={button.id}
                            href={button.href}
                            onClick={(e) => handleButtonClick(e, button)}
                            className="flex flex-col items-center gap-3 w-[85px] md:w-[100px] flex-shrink-0 group cursor-pointer"
                        >
                            {/* 아이콘 컨테이너 - 크기 증가 */}
                            <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-1">
                                <div className="w-full h-full transition-transform duration-500 group-hover:rotate-[8deg] drop-shadow-md">
                                    {button.icon}
                                </div>
                            </div>
                            <span className="text-[14px] md:text-[16px] font-black text-[#03346C] text-center leading-tight whitespace-nowrap opacity-80 group-hover:opacity-100 transition-all group-hover:translate-y-0.5">
                                {button.title}
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}