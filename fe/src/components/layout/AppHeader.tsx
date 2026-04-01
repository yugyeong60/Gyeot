import { Button } from '@/components/ui/button';
import logoImg from '@/assets/logo.png';
import GuestNav from './header/GuestNav';
import CounselorNav from './header/CounselorNav';
import YouthNav from './header/YouthNav';
import { useAuthAdapter } from '@/hooks/useAuthAdapter';
import { handleLogout } from '@/lib/logout';

export default function AppHeader() {
  const { isAuthenticated, role } = useAuthAdapter();

  const renderNav = () => {
    if (!isAuthenticated) return <GuestNav />;
    if (role === 'YOUTH') return <YouthNav />;
    if (role === 'COUNSELOR') return <CounselorNav />;
    return <GuestNav />;
  };

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col font-pretendard">


      {/* Main Header - Clean White */}
      <div className="w-full bg-white border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[4.5rem] relative">
            {/* 로고 */}
            <div className="relative h-full flex items-center w-[120px] sm:w-[150px]">
              <a
                href="/"
                className="absolute left-0 top-1/2 -translate-y-1/2 group z-20"
              >
                <img
                  src={logoImg}
                  alt="로고"
                  className="h-[90px] w-auto sm:h-[110px] transition-transform duration-300 group-hover:scale-110 drop-shadow-md max-w-none"
                />
              </a>
            </div>

            {/* 네비게이션 */}
            {renderNav()}

            {/* 비로그인 */}
            {!isAuthenticated && (
              <a href="/auth/login">
                <Button
                  variant="ghost"
                  className="
                    rounded-full
                    px-6
                    py-2
                    bg-[#03346C]/5
                    text-[#03346C]
                    font-bold
                    hover:bg-[#03346C]
                    hover:text-white
                    border border-[#03346C]/10
                    transition-all
                    duration-300
                    shadow-sm
                    hover:shadow-lg
                    hover:-translate-y-0.5
                    "
                >
                  로그인
                </Button>
              </a>
            )}

            {/* Role 없는 인증 상태 */}
            {isAuthenticated && !role && (
              <Button
                variant="ghost"
                className="text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors text-sm font-medium"
                onClick={handleLogout}
              >
                로그아웃
              </Button>
            )}

            {/* CLIENT */}
            {isAuthenticated && role === 'CLIENT' && (
              <div className="flex items-center gap-3">
                <a href="/auth/role">
                  <Button
                    className="
                        rounded-full
                        bg-[#03346C]
                        hover:bg-[#022a57]
                        text-white
                        font-bold
                        shadow-lg
                        shadow-blue-900/20
                        transition-all
                        hover:scale-105
                        hover:-translate-y-0.5
                    "
                  >
                    회원가입 이어서 하기
                  </Button>
                </a>
                <Button
                  variant="ghost"
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full"
                  onClick={handleLogout}
                >
                  로그아웃
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
