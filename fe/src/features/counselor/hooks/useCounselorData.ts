/**
 * Counselor Hooks - 상담사 관련 React Query 훅
 */
import { useQuery } from '@tanstack/react-query';
import { getCounselorList, type CounselorInfoResponse } from '@/features/counselor/api/counselorApi';

// Query Keys
export const counselorKeys = {
    all: ['counselor'] as const,
    list: () => [...counselorKeys.all, 'list'] as const,
};

/**
 * 상담사 목록 조회 훅
 */
export const useCounselorList = () => {
    return useQuery<CounselorInfoResponse[]>({
        queryKey: counselorKeys.list(),
        queryFn: getCounselorList,
        staleTime: 5 * 60 * 1000, // 5분
    });
};
