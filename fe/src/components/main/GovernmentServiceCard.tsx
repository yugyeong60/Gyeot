import { MessageCircle, FileText, Smartphone, MapPin, Youtube, Library, ClipboardCheck } from 'lucide-react';

export interface GovernmentService {
    id: number;
    title: string;
    description: string;
    link: string;
}

interface GovernmentServiceCardProps {
    service: GovernmentService;
}

const getIcon = (id: number) => {
    switch (id) {
        case 1: return <MessageCircle className="w-8 h-8 text-[#FFD43B]" />;  // 채팅상담
        case 2: return <FileText className="w-8 h-8 text-[#9775FA]" />;       // 게시판상담
        case 3: return <Smartphone className="w-8 h-8 text-[#4DABF7]" />;     // 모바일상담
        case 4: return <MapPin className="w-8 h-8 text-[#FF8787]" />;         // 주변 시설
        case 5: return <Youtube className="w-8 h-8 text-[#FA5252]" />;        // 영상
        case 6: return <Library className="w-8 h-8 text-[#51CF66]" />;        // 자료실
        case 7: return <ClipboardCheck className="w-8 h-8 text-[#FAB005]" />; // 심리검사
        default: return <FileText className="w-8 h-8 text-gray-400" />;
    }
}

const getShortTitle = (title: string) => {
    if (title.includes('1388')) return '청소년 1388';
    if (title.includes('모바일')) return '모바일 상담';
    if (title.includes('사이버')) return '게시판 상담';
    if (title.includes('활동정보')) return '활동 정보';
    if (title.includes('서울')) return '내 주변 시설';
    if (title.includes('정책연구원')) return '심리 상담 정보';
    return title.split(' ')[0];
}

export default function GovernmentServiceCard({ service }: GovernmentServiceCardProps) {
    return (
        <div
            className="flex flex-col items-center gap-3 w-[100px] flex-shrink-0 cursor-pointer group"
            onClick={() => window.open(service.link, '_blank')}
        >
            {/* Circular Icon Container */}
            <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-full flex items-center justify-center shadow-sm border border-white transition-all duration-300 group-hover:shadow-md group-hover:scale-105 group-active:scale-95">
                {getIcon(service.id)}
            </div>

            {/* Title Label */}
            <span className="text-[13px] font-bold text-[#141826] text-center leading-tight whitespace-nowrap">
                {getShortTitle(service.title)}
            </span>
        </div>
    );
}