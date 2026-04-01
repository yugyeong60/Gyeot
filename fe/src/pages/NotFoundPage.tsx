import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Home } from 'lucide-react';
import notFoundImage from '@/assets/404.jpg';

export default function NotFoundPage() {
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
            style={{ backgroundColor: '#1C2135' }}
        >
            {/* 404 이미지 - 테두리 페이드아웃 효과 */}
            <div
                className="max-w-sm w-full"
                style={{
                    maskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                    WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 70%)',
                }}
            >
                <img
                    src={notFoundImage}
                    alt="404 Not Found"
                    className="w-full"
                />
            </div>

            {/* 메시지 */}
            <h1 className="text-2xl font-bold text-white mt-6 mb-2">
                페이지를 찾을 수 없습니다.
            </h1>
            <p className="text-white/70 mb-8 text-center">
                요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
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
