// ============================================
// 백엔드 Response DTO 타입
// ============================================



export interface ApiResponseBody<T> {
    success: boolean;
    data: T;
    message: string;
    code?: string;
}

// ============================================
// 공통 Enum 타입
// ============================================

export type UserRole = 'YOUTH' | 'COUNSELOR' | 'CLIENT' | null;

export type CounselingStatus =
    | 'READY'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'EXPIRED';

export type UserCounselingStatus =
    | 'WAITING'
    | 'APPROVED'
    | 'REJECTED'

// ============================================
// 인증 관련 Response
// ============================================

export interface AuthUserResponse {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    profileImage?: string;
}

// ============================================
// 상담사 관련 Response
// ============================================

export interface CounselorInfoResponse {
    counselorId: number;
    name: string;
    nickname: string;
    qualificationCode?: string;
    url?: string;
}

export interface CounselingResponse {
    counselingId: number;
    title: string;
    counselorName: string;
    counselorNickname: string;
    category: string | null;
    date: string; // "YYYY-MM-DD"
    startTime: string; // "HH:mm"
    endTime: string; // "HH:mm"
    limit: number;
    currentParticipants: number;
    status: CounselingStatus;
}

export interface ApprovedYouthResponse {
    userCounselingId: number;
    youthId: number;
    youthName: string;
    youthNickname: string;
    description: string;
    category: string | null;
    status: UserCounselingStatus;
}
