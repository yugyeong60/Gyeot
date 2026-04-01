import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';

import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';
import LoginForm from '@/features/auth/components/LoginForm';
import AppHeader from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import mainBg from '@/assets/main-bg.jpg';
import { ChevronDown, Heart, Shield, Users, MessageCircleX, Lock, School, Moon } from 'lucide-react';
import { useAuthAdapter } from '@/hooks/useAuthAdapter';

// 사진 경로
import imgIndividual from '@/assets/images/개인상담.png';
import imgGroup from '@/assets/images/단체상담.png';
import imgHtp from '@/assets/images/그림상담.png';
import imgChatbot from '@/assets/images/AI상담.png';

const SERVICES = [
    {
        title: '개인 상담',
        desc: '1:1 전문 상담사와의 안전한 대화',
        img: imgIndividual,
        path: '/youth/counseling/individual',
    },
    {
        title: '집단 상담',
        desc: '비슷한 고민을 가진 친구들과 함께',
        img: imgGroup,
        path: '/youth/counseling/group',
    },
    {
        title: '그림 심리검사',
        desc: '그림으로 표현하는 나의 마음',
        img: imgHtp,
        path: '/public/htp',
    },
    {
        title: 'AI 챗봇',
        desc: '24시간 언제든 말을 걸 수 있는 친구',
        img: imgChatbot,
        path: '/youth/chatbot',
    },
];

const WHY_HARD = [
    {
        Icon: MessageCircleX,
        color: '#FF6B6B', // 코랄 레드
        bgColor: 'bg-[#FFF5F5]',
        text: '누군가에게 말하면 약한 사람으로 보일까봐',
    },
    {
        Icon: Lock,
        color: '#748FFC', // 로열 블루
        bgColor: 'bg-[#EDF2FF]',
        text: '친구들에게 말하면 소문이 날까봐',
    },
    {
        Icon: School,
        color: '#4DABF7', // 하늘색
        bgColor: 'bg-[#E7F5FF]',
        text: '학교 상담실은 너무 공식적이고 어색해서',
    },
    {
        Icon: Moon,
        color: '#FAB005', // 달빛 노랑
        bgColor: 'bg-[#FFF9DB]',
        text: '밤에 혼자 울 때 누구에게도 말할 수 없어서',
    },
];

const VALUES = [
    {
        icon: Shield,
        title: '완전한 익명',
        desc: '이름도, 얼굴도 필요 없어요',
        color: '#03346C',
        bgColor: 'bg-[#E6F0FA]',
    },
    {
        icon: Heart,
        title: '판단 없는 공간',
        desc: '있는 그대로의 당신을 받아줘요',
        color: '#5A8AB2',
        bgColor: 'bg-[#E6F0FA]',
    },
    {
        icon: Users,
        title: '전문 상담사',
        desc: '청소년 심리 전문가가 함께해요',
        color: '#03346C',
        bgColor: 'bg-[#E6F0FA]',
    },
];

export default function ServiceIntroPage() {
    const navigate = useNavigate();
    const [typedText, setTypedText] = useState('');
    const [showLogin, setShowLogin] = useState(false);
    const fullText = '당신은 혼자가 아니에요';
    const { isAuthenticated } = useAuthAdapter();

    // ✅ main 스크롤 컨테이너
    const mainRef = useRef<HTMLElement | null>(null);

    // ✅ framer-motion 스크롤 기준을 main으로 변경
    const { scrollYProgress } = useScroll({ container: mainRef });

    const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0.3]);

    useEffect(() => {
        let i = 0;
        const interval = setInterval(() => {
            setTypedText(fullText.slice(0, i));
            i++;
            if (i > fullText.length) clearInterval(interval);
        }, 80);
        return () => clearInterval(interval);
    }, []);

    const handleStartNow = () => {
        // ✅ window가 아니라 main 스크롤을 올려야 "최상단"으로 감
        mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        setShowLogin(true);
    };

    return (
        <div className="h-dvh w-full flex flex-col relative overflow-hidden text-[#03346C] antialiased selection:bg-[#03346C]/10">
            {/* 배경 */}
            <div className="fixed inset-0 -z-20">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${mainBg})` }} />
                <div className="absolute inset-0 bg-white/75 backdrop-blur-sm" />
            </div>

            {/* 헤더 (로그인 시에만 표시) */}
            {isAuthenticated && (
                <div className="z-50 shrink-0">
                    <AppHeader />
                </div>
            )}

            {/* ✅ main만 스크롤 + 커스텀 스크롤바 */}
            <main
                ref={mainRef}
                className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar overflow-x-hidden"
            >
                {/* 1. Hero - 감정적 공감 */}
                <section className="relative w-full min-h-screen flex items-center justify-center px-4 sm:px-10 md:px-20 transition-all duration-1000">
                    <div
                        className={`flex flex-col ${showLogin ? 'lg:flex-row lg:text-left text-center' : 'items-center text-center'
                            } items-center justify-center w-full max-w-7xl mx-auto gap-12 lg:gap-24`}
                    >
                        {/* 좌측: 타이틀 및 서브텍스트 */}
                        <motion.div
                            layout
                            style={{ y: heroY, opacity: heroOpacity }}
                            className={`flex-1 transition-all duration-700 ${showLogin ? 'max-w-xl' : 'max-w-4xl'}`}
                        >
                            <motion.h1
                                layout
                                className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 text-[#03346C] leading-tight"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                혼자 힘들어하고
                                <br />
                                있나요?
                            </motion.h1>

                            <motion.div
                                layout
                                className="mb-12 min-h-[3rem]"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                            >
                                <h2
                                    className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#5A8AB2]"
                                    style={{ fontFamily: "'Jua', sans-serif" }}
                                >
                                    {typedText}
                                </h2>
                            </motion.div>

                            {/* 기본 CTA 버튼 (로그인 전) - 로그인 상태에서는 숨김 */}
                            <AnimatePresence>
                                {!showLogin && !isAuthenticated && (
                                    <motion.div
                                        key="cta-buttons"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                                        transition={{ duration: 0.5 }}
                                        className="flex flex-col gap-4 w-full"
                                    >
                                        <Button
                                            onClick={() => setShowLogin(true)}
                                            className="w-full bg-[#03346C] text-white hover:bg-[#0455A8] px-12 py-8 rounded-full text-2xl font-bold shadow-2xl transition-all hover:scale-105 active:scale-95"
                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                        >
                                            로그인 후 시작하기
                                        </Button>
                                        <div className="grid grid-cols-1 gap-4">
                                            <Button
                                                onClick={() => navigate('/public/htp')}
                                                variant="outline"
                                                className="w-full bg-white/60 border-2 border-[#03346C]/20 text-[#03346C] px-8 py-8 rounded-full text-2xl font-bold backdrop-blur-sm hover:bg-white hover:border-[#03346C]/40 shadow-lg transition-all hover:scale-105 active:scale-95"
                                                style={{ fontFamily: "'Jua', sans-serif" }}
                                            >
                                                그림심리검사 체험
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* 우측: 로그인 폼 (활성화 시) */}
                        <AnimatePresence>
                            {showLogin && (
                                <motion.div
                                    key="login-side"
                                    initial={{ opacity: 0, x: 100, scale: 0.9 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    exit={{ opacity: 0, x: 100, scale: 0.9 }}
                                    transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                                    className="flex-1 w-full max-w-md"
                                >
                                    <LoginForm />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* 스크롤 유도 */}
                    <motion.div
                        className="absolute bottom-12"
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <ChevronDown className="w-8 h-8 text-[#03346C]/40" />
                    </motion.div>
                </section>

                {/* 2. 문제 공감 - "왜 말하기 어려울까?" */}
                <section className="w-full py-32 px-4 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.8 }}
                            className="text-center mb-20"
                        >
                            <h2
                                className="text-4xl md:text-6xl font-black text-[#03346C] mb-6"
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                왜 말하기 어려울까요?
                            </h2>
                            <p className="text-xl text-[#5A8AB2] font-bold">많은 청소년들이 비슷한 고민을 하고 있어요</p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {WHY_HARD.map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-50px' }}
                                    transition={{ delay: idx * 0.1, duration: 0.6 }}
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    className={`relative flex flex-col items-center text-center gap-8 p-12 rounded-[3.5rem] ${item.bgColor} border-4 border-white shadow-xl hover:shadow-2xl transition-all group overflow-hidden`}
                                >
                                    <div
                                        className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-10 blur-3xl transition-all group-hover:scale-150"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div
                                        className="relative flex-shrink-0 w-24 h-24 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110 group-hover:rotate-6"
                                        style={{ backgroundColor: item.color }}
                                    >
                                        <item.Icon className="w-12 h-12 text-white" strokeWidth={2.5} />
                                    </div>
                                    <div className="flex-1">
                                        <p
                                            className="text-2xl md:text-3xl text-[#03346C] font-bold leading-snug break-keep"
                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                        >
                                            {item.text}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="w-full py-32 px-4 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.8 }}
                            className="text-center mb-20"
                        >
                            <h2
                                className="text-4xl md:text-6xl font-black text-[#03346C] mb-6"
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                곁은 다릅니다
                            </h2>
                            <p className="text-xl text-[#5A8AB2] font-bold">안전하고 따뜻한 공간에서 시작하세요</p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {VALUES.map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.15, duration: 0.7 }}
                                    whileHover={{ y: -6, scale: 1.01 }}
                                    className={`relative flex flex-col items-center text-center p-8 rounded-[2rem] ${item.bgColor} border-2 border-white shadow-lg hover:shadow-2xl transition-all group overflow-hidden`}
                                >
                                    <div
                                        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl transition-all group-hover:scale-150"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div
                                        className="relative flex-shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl transition-transform group-hover:scale-110 group-hover:rotate-3 mb-6"
                                        style={{ backgroundColor: item.color }}
                                    >
                                        <item.icon className="w-10 h-10 text-white" strokeWidth={2.5} />
                                    </div>
                                    <div className="flex flex-col items-center text-center">
                                        <h3 className="text-2xl text-center font-bold text-[#03346C] mb-4" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            {item.title}
                                        </h3>
                                        <p className="text-lg text-center text-[#5A8AB2] leading-relaxed font-bold">{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 4. 서비스 소개 */}
                <section className="w-full py-32 px-4 bg-white">
                    <div className="max-w-7xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 0.8 }}
                            className="text-center mb-20"
                        >
                            <h2
                                className="text-4xl md:text-6xl font-black text-[#03346C] mb-6"
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                당신에게 맞는 방법을
                                <br />
                                선택하세요
                            </h2>
                            <p className="text-xl text-[#5A8AB2] font-bold">4가지 방법으로 마음을 나눌 수 있어요</p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {SERVICES.map((service, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-80px' }}
                                    transition={{ delay: idx * 0.1, duration: 0.7 }}
                                    whileHover={{ y: -8 }}
                                    className="group bg-white rounded-[2.5rem] overflow-hidden shadow-xl hover:shadow-2xl transition-all border border-[#03346C]/10"
                                >
                                    <div className="w-full aspect-[16/9] bg-gradient-to-br from-[#E6F0FA] to-white p-8 flex items-center justify-center border-b border-[#03346C]/10">
                                        <img
                                            src={service.img}
                                            alt={service.title}
                                            className="max-w-[80%] max-h-[80%] object-contain transition-transform duration-500 group-hover:scale-110"
                                        />
                                    </div>
                                    <div
                                        className="p-10 text-center transition-transform"
                                    >
                                        <h3 className="text-3xl flex-col items-center text-center font-bold text-[#03346C] mb-4" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            {service.title}
                                        </h3>
                                        <p className="text-lg text-[#5A8AB2] mb-0 leading-relaxed font-bold">{service.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 5. 최종 CTA - 강력한 전환 유도 (비로그인 시에만) */}
                {!isAuthenticated && (
                    <section className="w-full py-40 px-4 bg-white text-center">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, margin: '-100px' }}
                            transition={{ duration: 1 }}
                            className="max-w-4xl mx-auto"
                        >
                            <h2
                                className="text-5xl md:text-7xl font-black text-[#03346C] mb-8 leading-tight"
                                style={{ fontFamily: "'Jua', sans-serif" }}
                            >
                                이제 시작할
                                <br />
                                준비가 되셨나요?
                            </h2>
                            <p className="text-2xl text-[#5A8AB2] mb-16 font-medium">
                                지금 바로 곁과 함께하세요.
                                <br />
                                당신의 마음을 나눌 안전한 공간이 기다리고 있어요.
                            </p>

                            <div className="flex justify-center max-w-xl mx-auto">
                                <Button
                                    onClick={handleStartNow}
                                    className="w-full bg-[#03346C] text-white hover:bg-[#0455A8] py-8 rounded-full text-2xl font-bold shadow-2xl transition-all hover:scale-105 active:scale-95"
                                    style={{ fontFamily: "'Jua', sans-serif" }}
                                >
                                    지금 바로 시작하기 →
                                </Button>
                            </div>
                        </motion.div>
                    </section>
                )}
            </main>

            <ChatbotLauncher />
        </div>
    );
}
