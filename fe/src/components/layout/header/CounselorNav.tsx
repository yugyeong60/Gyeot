
import { HoverDropdown } from '@/components/common';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import CounselorNotificationDropdown from './CounselorNotificationDropdown';
import { handleLogout } from '@/lib/logout';



export default function CounselorNav() {

    const linkStyle = "flex items-center gap-1.5 px-4 py-2 text-lg font-bold text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 rounded-full transition-all duration-200 cursor-pointer";

    return (
        <div className="flex items-center space-x-6">
            <nav className="hidden md:flex items-center space-x-2">
                {/* 소개 (Dropdown) */}
                <HoverDropdown
                    label="소개"
                    items={[
                        { label: '곁 소개', href: '/intro/service' },
                        { label: '상담사 소개', href: '/intro/counselors' }
                    ]}
                    className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
                />

                {/* 상담수첩 관리 (Direct Link) */}
                <a href="/counselor/notebook" className={linkStyle}>
                    상담수첩 관리
                </a>

                {/* 상담 관리 (Dropdown) */}
                <HoverDropdown
                    label="상담 관리"
                    items={[
                        { label: '상담 상세 내역', href: '/counselor/schedule' },
                        { label: '집단 상담 개설', href: '/counselor/group/create' }
                    ]}
                    className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
                />

                {/* 마이페이지 (Direct Link) */}
                <a href="/counselor/mypage" className={linkStyle}>
                    마이페이지
                </a>
            </nav>

            {/* 우측 유틸리티 버튼 */}
            <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
                <CounselorNotificationDropdown />

                <Button
                    variant="ghost"
                    className="text-gray-700 hover:text-red-500 hover:bg-gray-100 gap-1 hidden sm:flex"
                    onClick={handleLogout}
                >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm">로그아웃</span>
                </Button>
            </div>
        </div>
    );
}
