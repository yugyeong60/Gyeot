import type { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    hover?: boolean;
    padding?: string;
}

/**
 * 반투명 유리 효과 카드 컴포넌트
 * 프로젝트 전반에서 사용되는 glassmorphism 스타일 카드
 */
export default function GlassCard({
    children,
    className = '',
    hover = false,
    padding = 'p-6',
}: GlassCardProps) {
    // If a custom background is provided in className, don't apply the default bg-black/40
    const hasCustomBg = className.includes('bg-');
    const baseClasses = `${hasCustomBg ? '' : 'bg-black/40'} border border-white/10 backdrop-blur rounded-lg shadow-md`;
    const hoverClasses = hover ? 'transition-transform hover:scale-[1.02] hover:shadow-lg' : '';

    return (
        <div className={`${baseClasses} ${hoverClasses} ${padding} ${className}`}>
            {children}
        </div>
    );
}
