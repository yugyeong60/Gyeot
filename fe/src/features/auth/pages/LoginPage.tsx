import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import mainBg from '@/assets/main-bg.jpg';

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleSocialLogin = (provider: 'google' | 'kakao' | 'naver') => {
        // 이전 경로가 있다면 로컬 스토리지에 저장 (OAuth 리다이렉트 후 복귀를 위해)
        const fromState = location.state?.from;
        if (fromState) {
            let fromPath = '';
            if (typeof fromState === 'string') {
                fromPath = fromState;
            } else if (typeof fromState === 'object' && 'pathname' in fromState) {
                fromPath = fromState.pathname + (fromState.search || '');
            }

            if (fromPath) {
                localStorage.setItem('redirectUrl', fromPath);
            }
        }

        const isLocal = window.location.hostname === 'localhost';
        const API_BASE_URL = isLocal
            ? 'http://localhost:8080'
            : (import.meta.env.VITE_APP_SERVER_URL || 'https://i14a308.p.ssafy.io/be');

        const authUrl = `${API_BASE_URL}/oauth2/authorization/${provider}`;

        // Redirect to backend OAuth endpoint
        window.location.href = authUrl;
    };



    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})` }}
            />

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />

            {/* Content */}
            <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
                <div className="absolute top-6 left-6">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#03346C] hover:text-[#0455A8] hover:bg-white/50"
                        onClick={() => navigate('/')}
                    >
                        ← 메인으로
                    </Button>
                </div>
                <Card className="w-full max-w-md bg-white shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] rounded-3xl border border-white/30 hover:shadow-[0_20px_50px_rgba(3,52,108,0.2)] hover:border-white/50 transition-all duration-500">
                    <CardHeader className="text-center space-y-4 pt-8 pb-2">
                        <CardTitle className="text-3xl font-bold text-[#03346C]">로그인</CardTitle>
                        <CardDescription className="text-[#011E4F]/70 text-base">
                            간편하게 로그인하고<br />
                            상담 서비스를 이용해보세요!
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-4 pb-8">
                        {/* Social Login Buttons */}
                        <div className="space-y-3">
                            <Button
                                variant="outline"
                                className="relative w-full bg-[#FEE500] hover:bg-[#ffe066] text-black border-none h-12 transition-colors duration-200 font-semibold"
                                onClick={() => handleSocialLogin('kakao')}
                            >
                                <svg className="absolute left-4 w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 3C6.477 3 2 6.477 2 10.765c0 2.21 1.585 4.3 4.237 5.724l-1.077 4.098c-.126.478.435.856.848.568l4.85-3.35c.37.035.744.055 1.142.055 5.523 0 10-3.477 10-7.765C22 6.477 17.523 3 12 3z" />
                                </svg>
                                카카오로 계속하기
                            </Button>
                            <Button
                                variant="outline"
                                className="relative w-full bg-[#03C75A] hover:bg-[#03C75A]/90 text-white border-none h-12 font-semibold"
                                onClick={() => handleSocialLogin('naver')}
                            >
                                <svg className="absolute left-4 w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z" />
                                </svg>
                                네이버로 계속하기
                            </Button>
                            <Button
                                variant="outline"
                                className="relative w-full bg-white hover:bg-gray-100 text-black border-gray-200 h-12 font-semibold"
                                onClick={() => handleSocialLogin('google')}
                            >
                                <svg className="absolute left-4 w-5 h-5" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                Google로 계속하기
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
