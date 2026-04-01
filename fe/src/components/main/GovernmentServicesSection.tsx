import { useRef } from 'react';
import GovernmentServiceCard from './GovernmentServiceCard';
import type { GovernmentService } from './GovernmentServiceCard';

const dummyServices: GovernmentService[] = [
    {
        id: 1,
        title: '청소년상담센터 1388',
        description: '전화 1388, 채팅·문자·카톡으로 365일 24시간 무료 상담 가능. 일상 고민부터 위기 상황까지.',
        link: 'https://www.youth.go.kr/youth/youth/contents/yngbgsCnsltForm.yt',
    },
    {
        id: 2,
        title: '청소년사이버상담센터',
        description: '1388 온라인·채팅 상담을 제공하는 기관. 여성가족부 주관, 한국청소년상담복지개발원 운영.',
        link: 'https://www.cyber1388.kr',
    },
    {
        id: 3,
        title: '청소년모바일상담센터 다들어줄개',
        description: '카톡, 앱, 문자(1661-5004) 등으로 24시간 무료 모바일 상담. 교육부 위탁 사업.',
        link: 'https://teentalk.or.kr',
    },
    {
        id: 4,
        title: '서울시청소년상담복지센터',
        description: '서울 청소년 대상 개인 상담, 심리검사, 사이버 상담, 위기 개입 등 제공.',
        link: 'https://www.teen1318.or.kr',
    },
];

export default function GovernmentServicesSection() {
    const scrollRef = useRef<HTMLDivElement>(null);

    return (
        <section className="bg-white py-24 overflow-x-hidden flex justify-end">
            {/* Rounded Blue Container - Bleeds to screen right and contains the text */}
            <div className="w-[calc(100%-80px)] md:w-[calc(100%-120px)] bg-[#F0F9FF] rounded-l-[120px] p-10 md:p-14 flex flex-col md:flex-row items-center gap-12">
                {/* Title Area - Now inside the blue container */}
                <div className="w-full md:w-[320px] flex-shrink-0 text-center md:text-left px-4">
                    <h2
                        className="text-4xl md:text-5xl font-black text-[#141826] leading-tight mb-6"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        관련 기관 / <br />
                        <span className="text-[#3D7EFF]">서비스</span>
                    </h2>
                    <p className="text-[#141826]/50 text-base font-bold leading-relaxed">
                        자주 찾는 서비스를 <br className="hidden md:block" /> 안내해 드립니다.
                    </p>
                </div>

                {/* Icons Area */}
                <div className="flex-1 w-full flex items-center justify-center md:justify-start gap-10 md:gap-16 overflow-x-auto scrollbar-hide py-4 px-8 overflow-hidden">
                    <div
                        ref={scrollRef}
                        className="flex items-center justify-start gap-10 md:gap-16"
                    >
                        {dummyServices.map((service) => (
                            <GovernmentServiceCard key={service.id} service={service} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}