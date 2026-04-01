import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Home } from 'lucide-react';
import serverErrorImage from '@/assets/500.jpg';

export default function ServerErrorPage() {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuthStore();

    const handleGoHome = () => {
        if (isAuthenticated && user?.role) {
            if (user.role === 'COUNSELOR') {
                navigate('/counselor');
            } else if (user.role === 'YOUTH') {
                navigate('/youth');
            } else {
                navigate('/');
            }
        } else {
            navigate('/');
        }
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center px-4"
            style={{ backgroundColor: '#111727' }}
        >
            {/* 500 이미지 - 테두리 페이드아웃 효과 */}
            <div
                className="max-w-sm w-full"
                style={{
                    maskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                    WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                }}
            >
                <img
                    src={serverErrorImage}
                    alt="500 Server Error"
                    className="w-full"
                />
            </div>

            {/* 메시지 */}
            <h1 className="text-2xl font-bold text-white mt-6 mb-2">
                서버에 문제가 발생했습니다.
            </h1>
            <p className="text-white/70 mb-8 text-center">
                잠시 후 다시 시도해 주세요.
            </p>

            {/* 홈으로 버튼 */}
            <button
                onClick={handleGoHome}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 border border-white/30 text-white font-medium rounded-xl transition-all duration-300 hover:scale-105"
            >
                <Home className="w-5 h-5" />
                홈으로
            </button>
        </div>
    );
}
