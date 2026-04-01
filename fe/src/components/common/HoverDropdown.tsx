import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropdownItem {
    label: string;
    href: string;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

interface HoverDropdownProps {
    label: string;
    items: DropdownItem[];
    className?: string;
}

export default function HoverDropdown({ label, items, className }: HoverDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [hoverTimer, setHoverTimer] = useState<number | null>(null);
    const [closeTimer, setCloseTimer] = useState<number | null>(null);
    const handleMouseEnter = () => {
        if (closeTimer) clearTimeout(closeTimer);
        const timer = setTimeout(() => setIsOpen(true), 150);
        setHoverTimer(timer);
    };

    const handleMouseLeave = () => {
        if (hoverTimer) clearTimeout(hoverTimer);
        const timer = setTimeout(() => setIsOpen(false), 200);
        setCloseTimer(timer);
    };

    return (
        <div
            className={cn("relative inline-block text-left", className)}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <button
                type="button"
                className={cn(
                    "flex items-center gap-1.5 px-3 py-2 text-lg font-bold transition-colors",
                    "text-[#03346C]/80 hover:text-[#03346C]", // Updated colors to match nav
                    isOpen && "text-[#03346C]"
                )}
            >
                {label}
                <ChevronDown
                    className={cn(
                        "h-4 w-4 transition-transform duration-300 text-black",
                        isOpen && "rotate-180"
                    )}
                />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div
                    className="absolute right-0 top-full mt-2 w-64 bg-white/95 backdrop-blur-md border border-gray-200 rounded-lg shadow-xl z-50 max-h-[600px] flex flex-col animate-in fade-in zoom-in-95 duration-300"
                >
                    {items.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={item.onClick}
                            className={cn(
                                "block px-4 py-3 text-sm text-gray-700",
                                "hover:bg-gray-50 hover:text-gray-900 transition-colors",
                                "first:rounded-t-lg last:rounded-b-lg"
                            )}
                        >
                            {item.label}
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}
