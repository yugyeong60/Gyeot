import HoverDropdown from '@/components/common/HoverDropdown';
import { useNavigate } from 'react-router-dom';

export default function GuestNav() {
    const navigate = useNavigate();

    const handleProtectedClick = (e: React.MouseEvent) => {
        e.preventDefault();
        alert('로그인이 필요한 서비스입니다.');
        navigate('/auth/login');
    };

    return (
        <nav className="hidden md:flex items-center space-x-2">
            {/* 소개 */}
            <HoverDropdown
                label="소개"
                items={[
                    { label: '곁 소개', href: '/intro/service' },
                    { label: '상담사 소개', href: '/intro/counselors' }
                ]}
                className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
            />

            {/* 그림심리검사 (Direct Link) */}
            <a
                href="/public/htp"
                className="flex items-center gap-1.5 px-4 py-2 text-lg font-bold text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 rounded-full transition-all duration-200 cursor-pointer"
            >
                그림심리검사
            </a>

            {/* 상담 신청 */}
            <HoverDropdown
                label="상담 신청"
                items={[
                    {
                        label: '개인 상담',
                        href: '/youth/counseling/private',
                        onClick: handleProtectedClick
                    },
                    {
                        label: '집단 상담',
                        href: '/youth/counseling/group',
                        onClick: handleProtectedClick
                    }
                ]}
                className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
            />
        </nav>
    );
}
