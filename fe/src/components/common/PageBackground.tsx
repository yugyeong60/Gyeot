import type { ReactNode } from 'react';
import mainBg from '@/assets/main-bg.jpg';

interface PageBackgroundProps {
    children: ReactNode;
    className?: string;
}

/**
 * 배경 이미지가 적용된 페이지 래퍼 컴포넌트
 * mainBg 이미지를 자동으로 적용하고 min-h-screen 설정
 */
export default function PageBackground({
    children,
    className = '',
}: PageBackgroundProps) {
    return (
        <div
            className={`min-h-screen bg-cover bg-center bg-no-repeat bg-fixed text-white ${className}`}
            style={{ backgroundImage: `url(${mainBg})` }}
        >
            {children}
        </div>
    );
}
