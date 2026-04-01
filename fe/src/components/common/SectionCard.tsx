import type { ReactNode } from 'react';

interface SectionCardProps {
    title: string;
    children: ReactNode;
    className?: string;
    headerClassName?: string;
    contentClassName?: string;
}

/**
 * 제목이 있는 섹션 카드 컴포넌트
 * GlassCard 스타일 + 제목 헤더 조합
 */
export default function SectionCard({
    title,
    children,
    className = '',
    headerClassName = '',
    contentClassName = '',
}: SectionCardProps) {
    const hasCustomBg = className.includes('bg-');
    const baseClasses = `${hasCustomBg ? '' : 'bg-black/40'} border border-white/20 backdrop-blur rounded-2xl shadow-sm overflow-hidden px-6 py-5`;

    return (
        <div className={`${baseClasses} ${className}`}>
            <div className={`mb-4 ${headerClassName}`}>
                <h2 className="text-xl font-black text-[#03346C] tracking-tight mt-3 ml-3   " style={{ fontFamily: "'Jua', sans-serif" }}>
                    {title}
                </h2>
            </div>
            <div className={`relative ${contentClassName}`}>
                {children}
            </div>
        </div>
    );
}
