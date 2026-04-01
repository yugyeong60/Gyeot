import type { UserRole } from './api';

// ============================================
// 인증 사용자 (프론트엔드)
// ============================================

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    profileImage?: string;
}

// ============================================
// Signup Request 타입
// ============================================

export interface YouthSignupData {
    avatarId: number;
    nickname?: string;
    age?: number;
    birth?: string; // yyyy-MM-dd
    gender?: 'MAN' | 'WOMAN';
    category?: string;
}

export interface CounselorSignupData {
    name?: string;
    nickname?: string;
    qualificationCode?: string;
}
