// NL_I_24 상담사 소개 페이지
import AppHeader from '@/components/layout/AppHeader';
import { useCounselorList } from '@/features/counselor/hooks/useCounselorData';
import { Loader2 } from 'lucide-react';
import mainBg from '@/assets/main-bg.jpg';
import ChatbotLauncher from '@/chatbot/components/ChatbotLauncher';

export default function CounselorIntroPage() {
  const { data: counselors, isLoading } = useCounselorList();

  return (
    <div className="h-dvh w-full flex flex-col relative overflow-hidden text-[#03346C] antialiased selection:bg-[#03346C]/10">
      {/* 배경 */}
      <div className="fixed inset-0 -z-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url(${mainBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
      </div>

      {/* 헤더 */}
      <div className="z-50 shrink-0">
        <AppHeader />
      </div>

      {/* ✅ 여기만 스크롤 + 커스텀 스크롤바 */}
      <main className="flex-1 min-h-0 w-full overflow-y-auto custom-scrollbar px-4 sm:px-6 lg:px-8 py-8">
        {/* ⭐ main 높이를 채우는 래퍼 + 짧으면 중앙 정렬 */}
        <div className="min-h-full flex items-center justify-center">
          {/* 가운데 정렬된 컨텐츠 박스 (가로는 그대로 7xl) */}
          <div className="w-full max-w-7xl mx-auto space-y-8">
            {/* 페이지 제목 */}
            <div className="text-center pt-6 mb-8">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-3">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03346C] via-[#0455A8] to-[#5A8AB2] drop-shadow-sm">
                  상담사 소개
                </span>
              </h1>
              <p className="text-[#011E4F]/70 text-base md:text-lg font-medium max-w-2xl mx-auto">
                곁에서 여러분의 이야기에 귀 기울이는 전문 상담사를 소개합니다
              </p>
            </div>

            {/* 로딩 상태 표시 */}
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 text-[#5A8AB2] animate-spin" />
              </div>
            ) : (
              /* 상담사 카드 그리드 */
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                role="list"
                aria-label="상담사 목록"
              >
                {(counselors ?? []).map((counselor) => (
                  <div
                    key={counselor.counselorId}
                    className="bg-white backdrop-blur-sm shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] rounded-lg border border-white/30 hover:shadow-[0_20px_50px_rgba(3,52,108,0.2)] hover:border-white/50 transition-all duration-500 p-6 group flex flex-row items-center gap-4 hover:-translate-y-1 cursor-pointer"
                  >
                    {/* 상담사 프로필 이미지 - 왼쪽 */}
                    <div className="flex-shrink-0 w-20 h-28 rounded-2xl overflow-hidden bg-gradient-to-br from-[#03346C] to-[#5A8AB2] flex items-center justify-center text-white text-2xl font-bold shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-transform duration-500">
                      {counselor.url ? (
                        <img
                          src={counselor.url}
                          alt={counselor.nickname}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement!.textContent = counselor.nickname.charAt(0);
                          }}
                        />
                      ) : (
                        counselor.nickname.charAt(0)
                      )}
                    </div>

                                        {/* 상담사 정보 - 오른쪽 */}
                                        <div className="flex-1 flex flex-col gap-2">
                                            <div>
                                                <h3 className="text-lg font-bold text-[#03346C] group-hover:text-[#0455A8] transition-colors duration-300">
                                                    {counselor.nickname}
                                                </h3>
                                                <p className="text-sm text-[#5A8AB2] group-hover:text-[#03346C] transition-colors duration-300">
                                                    {/* 이름 숨김 처리 */}
                                                </p>
                                            </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 bg-[#03346C]/5 group-hover:bg-[#03346C]/10 rounded-full px-3 py-1 transition-colors duration-300">
                          <span className="text-xs font-medium text-[#5A8AB2]">자격증</span>
                          <span className="text-xs text-[#011E4F] font-semibold">
                            {counselor.qualificationCode}
                          </span>
                        </div>

                        {counselor.verified && (
                          <div className="flex items-center gap-1.5 bg-green-50 group-hover:bg-green-100 rounded-full px-3 py-1 transition-colors duration-300">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            <span className="text-xs font-semibold text-green-700">인증 완료</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <ChatbotLauncher />
    </div>
  );
}
