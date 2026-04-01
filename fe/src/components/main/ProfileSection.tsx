import { Button } from '@/components/ui/button';
import { User, Loader2 } from 'lucide-react';
import { useYouthInfo, useYouthCounselings, useYouthCompletedCounselings } from '@/features/youth/hooks/useYouthData';
import type { MyCounselingResponse } from '@/features/youth/api/youthApi';

export default function ProfileSection() {
    // 백엔드 API 데이터 조회
    const { data: youthInfo, isLoading: isLoadingInfo } = useYouthInfo();
    const { data: counselings, isLoading: isLoadingCounselings } = useYouthCounselings();
    const { data: completedCounselings, isLoading: isLoadingCompleted } = useYouthCompletedCounselings();

    // 통계 계산
    const pendingCount = counselings?.filter((c: MyCounselingResponse) => ['WAITING'].includes(c.userCounselingStatus)).length ?? 0;
    const confirmedCount = counselings?.filter((c: MyCounselingResponse) => ['APPROVED'].includes(c.userCounselingStatus)).length ?? 0;
    const completedCount = completedCounselings?.length ?? 0;

    const isLoading = isLoadingInfo || isLoadingCounselings || isLoadingCompleted;

    // 프로필 닉네임 (API 데이터 우선, 없으면 기본값)
    const nickname = youthInfo?.nickname ?? '사용자';

    // 아바타 이미지 (TODO: 아바타 ID에 따른 이미지 매핑)
    const avatarName = youthInfo?.avatarName;

    return (
        <div className="w-64 h-96 flex flex-col">
            {/* 프로필 카드 */}
            <div className="bg-gray-600/80 backdrop-blur-sm rounded-xl p-6 relative flex-1 flex flex-col">
                {/* 마이페이지 버튼 */}
                <div className="absolute top-4 right-4">
                    <a href="/youth/mypage">
                        <Button
                            variant="outline"
                            size="sm"
                            className="bg-white/90 text-gray-700 border-0 text-xs hover:bg-white"
                        >
                            마이페이지
                        </Button>
                    </a>
                </div>

                {/* 프로필 이미지 */}
                <div className="flex flex-col items-center justify-center flex-1">
                    <div className="w-20 h-20 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden border-4 border-white/30">
                        {isLoadingInfo ? (
                            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                        ) : avatarName ? (
                            // TODO: 아바타 이미지 URL로 교체
                            <div className="w-full h-full bg-indigo-400 flex items-center justify-center text-white font-bold">
                                {avatarName.charAt(0)}
                            </div>
                        ) : (
                            <User className="w-10 h-10 text-gray-400" />
                        )}
                    </div>

                    {/* 닉네임 */}
                    <p className="mt-4 text-white text-lg font-medium">
                        {isLoadingInfo ? '...' : nickname}
                    </p>
                </div>
            </div>

            {/* 신청 현황 */}
            <div className="mt-4 bg-gray-100 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">신청 현황</h4>

                <div className="flex items-center justify-between">
                    {/* 신청중 */}
                    <div className="text-center flex-1">
                        <p className="text-sm font-semibold text-gray-800">예약 대기</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {isLoading ? '-' : pendingCount}
                        </p>
                    </div>

                    <span className="text-gray-400 text-lg">&gt;</span>

                    {/* 신청 완료 */}
                    <div className="text-center flex-1">
                        <p className="text-sm font-semibold text-gray-800">예약 확정</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {isLoading ? '-' : confirmedCount}
                        </p>
                    </div>

                    <span className="text-gray-400 text-lg">&gt;</span>

                    {/* 상담 완료 */}
                    <div className="text-center flex-1">
                        <p className="text-sm font-semibold text-gray-800">상담 완료</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {isLoading ? '-' : completedCount}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

