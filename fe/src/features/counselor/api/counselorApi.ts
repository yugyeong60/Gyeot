/**
 * Counselor API - 상담사 관련 API
 */
import { apiClient } from '@/lib/axios';

// ============================================
// Types
// ============================================

export interface CounselorInfoResponse {
    counselorId: number;
    name: string;
    nickname: string;
    qualificationCode: string;
    userId?: string;
    verified?: boolean;
    url?: string;
}

interface ApiResponse<T> {
    status: number;
    message: string;
    data: T;
}

// ============================================
// APIs
// ============================================

/**
 * 상담사 목록 전체 조회
 * GET /counselor/list
 */
export const getCounselorList = async (): Promise<CounselorInfoResponse[]> => {
    const response = await apiClient.get<ApiResponse<CounselorInfoResponse[]>>('/counselor/list');
    return response.data.data;
};

/**
 * 특정 상담사 프로필 조회
 * GET /counselor/{counselorId}
 */
export const getCounselorProfile = async (counselorId: number): Promise<CounselorInfoResponse> => {
    const response = await apiClient.get<ApiResponse<CounselorInfoResponse>>(`/counselor/${counselorId}`);
    return response.data.data;
};
