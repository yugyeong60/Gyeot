import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/store/authStore';
import { getCurrentUser } from '@/features/auth/api/authApi';

export default function LoginSuccessPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login } = useAuthStore();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleCallback = async () => {
            try {

                // 1. Check if token is in URL (new flow)
                const tokenFromUrl = searchParams.get('token');

                if (tokenFromUrl) {
                    // Store token in localStorage
                    localStorage.setItem('accessToken', tokenFromUrl);
                } else {
                    // ✅ Cookie에서 ACCESS_TOKEN 읽기
                    const cookieToken = document.cookie
                        .split('; ')
                        .find(row => row.startsWith('ACCESS_TOKEN='))
                        ?.split('=')[1];

                    if (cookieToken) {
                        localStorage.setItem('accessToken', cookieToken);
                    } else {
                        // 3. Fail
                        setError('로그인 정보를 찾을 수 없습니다.');
                    }
                }

                // 2. Fetch user information (will use cookie or localStorage token)
                const user = await getCurrentUser();

                // 3. Update auth store
                const token = tokenFromUrl || null;
                login(token, user);

                // 4. Route based on user role (Purely based on API response)
                if (!user.role || user.role === 'CLIENT') {
                    // New user - needs to select role
                    navigate('/auth/role', { replace: true });
                } else if (user.role === 'YOUTH' || user.role === 'COUNSELOR') {
                    // ✅ 로그인 성공 시 활동 시간 초기화 (자동 로그아웃 방지)
                    localStorage.setItem('lastActivityTime', Date.now().toString());

                    // Check for saved redirect URL (from auto-logout or protected route)
                    const redirectUrl = localStorage.getItem('redirectUrl');

                    if (redirectUrl) {
                        localStorage.removeItem('redirectUrl');
                        navigate(redirectUrl, { replace: true });
                    } else {
                        const targetPath = user.role === 'YOUTH' ? '/youth' : '/counselor';
                        navigate(targetPath, { replace: true });
                    }
                } else {
                    throw new Error('알 수 없는 사용자 역할입니다.');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : '로그인 처리 중 오류가 발생했습니다.');

                // Redirect to login page after 3 seconds
                setTimeout(() => {
                    navigate('/auth/login', { replace: true });
                }, 3000);
            }
        };

        handleCallback();
    }, [searchParams, navigate, login]);

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 max-w-md w-full text-center">
                    <div className="mb-4">
                        <svg
                            className="mx-auto h-12 w-12 text-red-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">로그인 실패</h2>
                    <p className="text-zinc-400 mb-4">{error}</p>
                    <p className="text-sm text-zinc-500">잠시 후 로그인 페이지로 이동합니다...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 max-w-md w-full text-center">
                <div className="mb-4">
                    <div className="mx-auto h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">로그인 처리 중</h2>
                <p className="text-zinc-400">잠시만 기다려주세요...</p>
            </div>
        </div>
    );
}
