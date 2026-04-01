/**
 * Youth Hooks - 청소년 관련 React Query 훅
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getYouthInfo,
    updateYouthInfo,
    getYouthCounselings,
    getYouthCompletedCounselings,
    applyIndividualCounseling,
    applyGroupCounseling,
    getYouthDiary,
    createYouthDiary,
    updateYouthDiary,
    type YouthInfoResponse,
    type MyCounselingResponse,
    type YouthInfoUpdateRequest,
    type ApplyIndividualCounselingRequest,
    type ApplyGroupCounselingRequest,
    type CounselingDiaryResponse,
    type CounselingDiaryCreateRequest,
    type CounselingDiaryUpdateRequest,
} from '@/features/youth/api/youthApi';

// Query Keys
export const youthKeys = {
    all: ['youth'] as const,
    info: () => [...youthKeys.all, 'info'] as const,
    counselings: () => [...youthKeys.all, 'counselings'] as const,
    completedCounselings: () => [...youthKeys.all, 'completedCounselings'] as const,
    diary: (counselingId: number) => [...youthKeys.all, 'diary', counselingId] as const,
};

/**
 * 청소년 프로필 조회 훅
 */
export const useYouthInfo = () => {
    return useQuery<YouthInfoResponse>({
        queryKey: youthKeys.info(),
        queryFn: getYouthInfo,
        staleTime: 5 * 60 * 1000, // 5분
        retry: 1,
    });
};

/**
 * 청소년 프로필 수정 훅
 */
export const useUpdateYouthInfo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: Partial<YouthInfoUpdateRequest>) => updateYouthInfo(data),
        onSuccess: () => {
            // 프로필 정보 캐시 무효화
            queryClient.invalidateQueries({ queryKey: youthKeys.info() });
        },
    });
};

/**
 * 청소년 상담 예약 내역 조회 훅
 */
export const useYouthCounselings = () => {
    return useQuery<MyCounselingResponse[]>({
        queryKey: youthKeys.counselings(),
        queryFn: getYouthCounselings,
        staleTime: 1 * 60 * 1000, // 1분
        retry: 1,
    });
};

/**
 * 청소년 완료된 상담 내역 조회 훅
 */
export const useYouthCompletedCounselings = () => {
    return useQuery<MyCounselingResponse[]>({
        queryKey: youthKeys.completedCounselings(),
        queryFn: getYouthCompletedCounselings,
        staleTime: 1 * 60 * 1000, // 1분
        retry: 1,
    });
};

/**
 * 개인 상담 신청 훅
 */
export const useApplyIndividualCounseling = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: ApplyIndividualCounselingRequest) => applyIndividualCounseling(data),
        onSuccess: () => {
            // 상담 예약 내역 캐시 무효화
            queryClient.invalidateQueries({ queryKey: youthKeys.counselings() });
        },
    });
};

/**
 * 집단 상담 신청 훅
 */
export const useApplyGroupCounseling = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: ApplyGroupCounselingRequest) => applyGroupCounseling(data),
        onSuccess: () => {
            // 상담 예약 내역 캐시 무효화
            queryClient.invalidateQueries({ queryKey: youthKeys.counselings() });
        },
    });
};

/**
 * 소감문 조회 훅
 */
export const useYouthDiary = (counselingId: number, enabled: boolean = true) => {
    return useQuery<CounselingDiaryResponse>({
        queryKey: youthKeys.diary(counselingId),
        queryFn: () => getYouthDiary(counselingId),
        enabled: enabled && !!counselingId,
        staleTime: 5 * 60 * 1000,
        retry: 0, // 소감문이 없을 때 404가 날 수 있으므로 재시도 안함
    });
};

/**
 * 소감문 작성 훅
 */
export const useCreateYouthDiary = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ counselingId, data }: { counselingId: number; data: CounselingDiaryCreateRequest }) =>
            createYouthDiary(counselingId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: youthKeys.diary(variables.counselingId) });
        },
    });
};

/**
 * 소감문 수정 훅
 */
export const useUpdateYouthDiary = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ counselingId, data }: { counselingId: number; data: CounselingDiaryUpdateRequest }) =>
            updateYouthDiary(counselingId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: youthKeys.diary(variables.counselingId) });
        },
    });
};
