import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/store/authStore';
import { User, GraduationCap, Home } from 'lucide-react';
import mainBg from '@/assets/main-bg.jpg';

export default function RoleSelectPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeRole = async () => {
            // const roleParam = searchParams.get('role'); // Not using URL param anymore

            try {
                // 백엔드에서 현재 사용자 정보 가져오기
                const { getCurrentUser } = await import('@/features/auth/api/authApi');
                const user = await getCurrentUser();



                // zustand store 업데이트
                login(null, user);

                // 이미 역할이 있으면 해당 홈으로 리다이렉트 (CLIENT가 아니면 가입할 필요 없음)
                if (user.role === 'YOUTH') {
                    navigate('/youth', { replace: true });
                    return;
                } else if (user.role === 'COUNSELOR') {
                    navigate('/counselor', { replace: true });
                    return;
                }

                // CLIENT면 역할 선택 UI 표시
            } catch (error) {
                // 세션이 없거나 에러가 나면 로그인 페이지로
                navigate('/auth/login', { replace: true });
            } finally {
                setLoading(false);
            }
        };

        // If not authenticated, or even if expected to be, re-verify
        initializeRole();
    }, [searchParams, navigate, login]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="text-[#03346C] font-bold text-lg animate-pulse" style={{ fontFamily: "'Jua', sans-serif" }}>
                    사용자 정보 확인 중...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex flex-col relative overflow-hidden font-[Pretendard]">
            {/* Background Image & Overlay */}
            <div className="fixed inset-0 z-0">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                    style={{ backgroundImage: `url(${mainBg})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen p-4 py-10">
                {/* Home Navigation */}
                <div className="absolute top-6 right-6 z-20">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                            // Clear all auth data when going home
                            localStorage.removeItem('auth-storage');
                            localStorage.removeItem('accessToken');
                            navigate('/');
                        }}
                        className="rounded-full bg-white/50 hover:bg-white text-[#03346C] shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-105"
                        aria-label="홈으로 돌아가기"
                    >
                        <Home className="h-6 w-6" />
                    </Button>
                </div>

                <div className="flex-1 flex items-center justify-center">
                    <div className="w-full max-w-4xl animate-in fade-in-up duration-700">
                        <div className="text-center mb-12">
                            <h1 className="text-4xl md:text-5xl font-black text-[#03346C] mb-4 drop-shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                회원가입 유형 선택
                            </h1>
                            <p className="text-[#5A8AB2] text-lg font-bold">
                                곁 서비스 이용을 위해 역할을 선택해주세요.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                            {/* 청소년 선택 카드 */}
                            <button
                                onClick={() => navigate('/auth/signup/youth')}
                                className="group relative focus:outline-none"
                            >
                                <Card className="h-full bg-white/60 backdrop-blur-xl border border-white/80 rounded-[40px] shadow-[0_20px_60px_rgba(3,52,108,0.1)] hover:shadow-[0_30px_80px_rgba(3,52,108,0.2)] transition-all duration-500 group-hover:-translate-y-2 group-hover:bg-white/80 overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-blue-400/0 group-hover:to-blue-100/30 transition-all duration-500" />
                                    <CardHeader className="flex flex-col items-center pt-12 pb-8 relative z-10">
                                        <div className="w-28 h-28 rounded-[30px] bg-blue-100/50 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-500 shadow-inner">
                                            <User className="w-14 h-14 text-[#03346C]" />
                                        </div>
                                        <CardTitle className="text-3xl font-black text-[#03346C] mb-3" style={{ fontFamily: "'Jua', sans-serif" }}>청소년 회원</CardTitle>
                                        <CardDescription className="text-[#5A8AB2] text-center font-medium leading-relaxed">
                                            상담을 받고 싶으신가요?<br />
                                            전문 상담사가 당신의 이야기를 기다리고 있어요.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pb-12 px-10 relative z-10">
                                        <div className="w-full py-4 rounded-2xl bg-[#03346C]/5 text-[#03346C] text-lg font-black text-center group-hover:bg-[#03346C] group-hover:text-white transition-all duration-300 shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            청소년으로 가입하기
                                        </div>
                                    </CardContent>
                                </Card>
                            </button>

                            {/* 상담사 선택 카드 */}
                            <button
                                onClick={() => navigate('/auth/signup/counselor')}
                                className="group relative focus:outline-none"
                            >
                                <Card className="h-full bg-white/60 backdrop-blur-xl border border-white/80 rounded-[40px] shadow-[0_20px_60px_rgba(3,52,108,0.1)] hover:shadow-[0_30px_80px_rgba(3,52,108,0.2)] transition-all duration-500 group-hover:-translate-y-2 group-hover:bg-white/80 overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/0 to-emerald-400/0 group-hover:to-emerald-100/30 transition-all duration-500" />
                                    <CardHeader className="flex flex-col items-center pt-12 pb-8 relative z-10">
                                        <div className="w-28 h-28 rounded-[30px] bg-emerald-100/50 flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-emerald-100 transition-all duration-500 shadow-inner">
                                            <GraduationCap className="w-14 h-14 text-emerald-700" />
                                        </div>
                                        <CardTitle className="text-3xl font-black text-[#03346C] mb-3" style={{ fontFamily: "'Jua', sans-serif" }}>상담사 회원</CardTitle>
                                        <CardDescription className="text-[#5A8AB2] text-center font-medium leading-relaxed">
                                            청소년들의 고민을 들어주고 싶으신가요?<br />
                                            당신의 따뜻한 전문성을 발휘해보세요.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pb-12 px-10 relative z-10">
                                        <div className="w-full py-4 rounded-2xl bg-emerald-700/5 text-emerald-800 text-lg font-black text-center group-hover:bg-emerald-700 group-hover:text-white transition-all duration-300 shadow-sm" style={{ fontFamily: "'Jua', sans-serif" }}>
                                            상담사로 가입하기
                                        </div>
                                    </CardContent>
                                </Card>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
