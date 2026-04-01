/**
 * Youth API - 청소년 관련 API
 * 백엔드 연동
 */

import { apiClient } from '@/lib/axios';
import { format } from 'date-fns';
import type { UserCounselingStatus } from '@/types/api';

// ============================================
// Types
// ============================================

export type Gender = 'MAN' | 'WOMAN';

// 백엔드 WorriedCategory enum 값
export type WorriedCategory =
    | 'FAMILY'           // 가족
    | 'DELINQUENCY'      // 비행
    | 'SCHOOL_ADAPTATION'// 학교적응
    | 'CAREER'           // 진로
    | 'SEXUALITY'        // 성
    | 'PERSONALITY'      // 성격
    | 'INTERPERSONAL'    // 대인관계
    | 'MENTAL_HEALTH'    // 정신건강
    | 'LIFESTYLE'        // 생활습관
    | 'INTERNET_USAGE'   // 인터넷사용
    | 'LABOR'            // 근로
    | 'OTHERS';          // 기타

export type CounselingType = 'INDIVIDUAL' | 'GROUP';
// Backend CounselingStatus: READY, IN_PROGRESS, COMPLETED, EXPIRED
// Frontend also supports WAITING, APPROVED for future compatibility if needed, but primarily uses backend values.
export type CounselingStatus = 'READY' | 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED' | UserCounselingStatus | 'PENDING' | 'CONFIRMED' | 'CANCELLED';

// Backend uses Java LocalTime, so we define a corresponding type alias for clarity.
export type LocalTime = string; // Format: "HH:mm:ss"

/**
 * 청소년 프로필 응답
 */
export interface YouthInfoResponse {
    youthId: number;
    nickname: string;
    birth: string; // yyyy-MM-dd
    gender: Gender;
    category: WorriedCategory;
    avatarId: number | null;
    avatarName: string | null;
}

/**
 * 청소년 상담 내역 응답
 */
export interface MyCounselingResponse {
    counselingId: number;
    type: CounselingType;
    category: WorriedCategory;
    date: string; // yyyy-MM-dd
    time: LocalTime; // Backend LocalTime like "HH:mm:ss" usually, mapped to "HH:mm" in frontend
    endTime?: string; // HH:mm (Calculated frontend)
    status: CounselingStatus; // Backend CounselingStatus
    userCounselingStatus: UserCounselingStatus; // Backend UserCounselingStatus (WAITING, APPROVED...)
    description: string | null;
    counselorNickname: string;
    title?: string;
}

/**
 * 소감문(상담 일기) 응답
 */
export interface CounselingDiaryResponse {
    counselingId: number;
    title: string;
    date: string;
    record: string;
    createdAt: string;
    updatedAt: string;
}

/**
 * 소감문 작성 요청
 */
export interface CounselingDiaryCreateRequest {
    record: string;
}

/**
 * 소감문 수정 요청
 */
export interface CounselingDiaryUpdateRequest {
    record: string;
}

/**
 * 예약 가능한 상담 슬롯 응답
 */
export interface AvailableCounselingResponse {
    counselingId: number;
    date: string;
    startTime: string;
    counselorId: number;
    counselorName: string;
}

// ============================================
// API Response Wrapper
// ============================================

interface ApiResponse<T> {
    status: number;
    message: string;
    data: T;
}

// ============================================
// Youth Profile APIs
// ============================================

/**
 * 청소년 프로필 조회
 * GET /youth/info
 */
export const getYouthInfo = async (): Promise<YouthInfoResponse> => {
    const response = await apiClient.get<ApiResponse<YouthInfoResponse>>('/youth/info');
    return response.data.data;
};

/**
 * 청소년 프로필 수정
 * PUT /youth/info
 */
export interface YouthInfoUpdateRequest {
    nickname?: string;
    birth?: string;        // yyyy-MM-dd 형식
    gender?: Gender;
    category?: WorriedCategory;
    avatarId?: number;
}

export const updateYouthInfo = async (data: Partial<YouthInfoUpdateRequest>): Promise<YouthInfoResponse> => {
    const response = await apiClient.put<ApiResponse<YouthInfoResponse>>('/youth/info', data);
    return response.data.data;
};

// ============================================
// Youth Counseling APIs
// ============================================


/**
 * 청소년 본인 예약 내역 전체 조회
 * GET /counseling/youth
 */
export const getYouthCounselings = async (): Promise<MyCounselingResponse[]> => {
    const response = await apiClient.get<ApiResponse<MyCounselingResponse[]>>('/counseling/youth');
    return response.data.data.map(item => {
        const cleanStart = item.time.substring(0, 5);
        return {
            ...item,
            time: cleanStart,
            endTime: calculateEndTime(cleanStart)
        };
    });
};

function calculateEndTime(startTime: string): string {
    if (!startTime) return '';
    const parts = startTime.split(':');
    if (parts.length < 2) return '';

    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);

    if (isNaN(h) || isNaN(m)) return '';

    const date = new Date();
    date.setHours(h, m);
    date.setHours(date.getHours() + 2); // 2 hours duration
    return format(date, 'HH:mm');
}

/**
 * 청소년 완료한 상담 리스트
 * GET /counseling/youth/completed
 */
export const getYouthCompletedCounselings = async (): Promise<MyCounselingResponse[]> => {
    const response = await apiClient.get<ApiResponse<MyCounselingResponse[]>>('/counseling/youth/completed');
    return response.data.data;
};

/**
 * 예약 가능한 개인 상담 슬롯 조회
 * GET /counseling/youth/individual
 */
export const getAvailableIndividualCounselings = async (
    counselorId: number,
    date: string // yyyy-MM-dd
): Promise<AvailableCounselingResponse[]> => {
    const response = await apiClient.get<ApiResponse<AvailableCounselingResponse[]>>(
        '/counseling/youth/individual',
        {
            params: { counselorId, date }
        }
    );
    return response.data.data;
};

// ============================================
// Counseling Application APIs
// ============================================

/**
 * 개인 상담 예약 신청
 * POST /counseling-application/individual
 */
export interface ApplyIndividualCounselingRequest {
    counselingId: number;
    category: WorriedCategory;
    description: string;
}

export const applyIndividualCounseling = async (data: ApplyIndividualCounselingRequest): Promise<void> => {
    await apiClient.post('/counseling-application/individual', data);
};

/**
 * 집단 상담 예약 신청
 * POST /counseling-application/group
 */
export interface ApplyGroupCounselingRequest {
    counselingId: number;
    description: string;
}

export const applyGroupCounseling = async (data: ApplyGroupCounselingRequest): Promise<void> => {
    await apiClient.post('/counseling-application/group', data);
};

// ============================================
// Counseling Diary APIs (소감문)
// ============================================

/**
 * 소감문 조회
 * GET /counseling-diary/{counselingId}
 */
export const getYouthDiary = async (counselingId: number): Promise<CounselingDiaryResponse> => {
    const response = await apiClient.get<ApiResponse<CounselingDiaryResponse>>(`/counseling-diary/${counselingId}`);
    return response.data.data;
};

/**
 * 소감문 작성
 * POST /counseling-diary/{counselingId}
 */
export const createYouthDiary = async (
    counselingId: number,
    data: CounselingDiaryCreateRequest
): Promise<CounselingDiaryResponse> => {
    const response = await apiClient.post<ApiResponse<CounselingDiaryResponse>>(`/counseling-diary/${counselingId}`, data);
    return response.data.data;
};

/**
 * 소감문 수정
 * PUT /counseling-diary/{counselingId}
 */
export const updateYouthDiary = async (
    counselingId: number,
    data: CounselingDiaryUpdateRequest
): Promise<CounselingDiaryResponse> => {
    try {
        const response = await apiClient.put<ApiResponse<CounselingDiaryResponse>>(`/counseling-diary/${counselingId}`, data);
        return response.data.data;
    } catch (error: any) {
        // 404 Not Found 인 경우, 수정할 소감문이 없다는 뜻이므로 새로 생성(POST) 시도
        if (error.response && error.response.status === 404) {
            return createYouthDiary(counselingId, data);
        }
        throw error;
    }
};
