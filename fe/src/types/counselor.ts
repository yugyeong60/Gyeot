import type { LocalTime } from "@/features/youth/api/youthApi"
import { type CounselorInfoResponse } from "@/features/counselor/api/counselorApi"

export interface Schedule {
    id: string;
    date: string;
    startTime: string; // 필수
    endTime: string;   // 필수
    time: string;         // 필수 (startTime + endTime 조합으로 항상 생성)
    type: 'INDIVIDUAL' | 'GROUP';
    status: 'READY' | 'IN_PROGRESS' | 'CONFIRMED' | 'COMPLETED' | 'CANCELED' | 'CANCELLED' | 'EXPIRED';
    youthName: string;
    youthId: string;
    category: string;
    title: string;        // 필수 (상담 제목 혹은 카테고리명으로 보장)
    limit: number;
    currentParticipants: number;
}

export interface ConsultationNote {
    id: string;
    date: string;
    content: string;
    sentiment?: string; // 'HAPPY', 'SAD', etc.
}

export interface YouthProfileDetail {
    id: string;
    nickname: string;
    age: number;
    gender: 'MALE' | 'FEMALE';
    worryCategories: string[];
    bio?: string; // 청소년이 작성한 상담 전 글
    profileImage?: string;
    visitCount: number;
}

export interface NotebookEntry {
    id: string;
    studentId: string;
    studentName: string;
    studentAvatar?: string;
    lastConsulted: string; // YYYY-MM-DD
    title: string;
    content: string;
    date: string; // YYYY-MM-DD (작성일)
    category: string;
    type: 'INDIVIDUAL' | 'GROUP';
}

export interface CounselingSession {
    counselingId: number;
    counselorId: string;
    counselorName?: string;
    type: 'INDIVIDUAL' | 'GROUP';
    category: string;
    title: string;
    date: string;
    time: LocalTime;      // "HH:mm-HH:mm" 형식
    startTime: string;    // 필수
    endTime: string;      // 필수
    description: string;
    status: 'READY' | 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'COMPLETED' | 'EXPIRED' | 'IN_PROGRESS';
    limit: number;
    currentParticipants?: number;
    counselorProfileImage?: string;
    counselorProfile?: CounselorInfoResponse;
    createdAt: string;
    updatedAt?: string;
}


// 내 상담 내역 Response
export interface MyCounselingResponse {
    counselingId: number;
    type: 'INDIVIDUAL' | 'GROUP';
    category: string;
    title: string;
    date: string;
    time: LocalTime;
    status: string;
    userCounselingStatus: string;
    description: string;
}

// Form Data Type
export interface GroupCreateData {
    title: string;
    category: string | null;
    date: Date | undefined;
    startTime: LocalTime;
    endTime: LocalTime;
    limit: number;
}

// From General MyPage API
export interface Profile {
    name: string;
    nickname?: string;
    role: string;
    qualificationCode: string; // Changed from role misuse
    imageUrl: string;
}

export interface ScheduleItem {
    id: string;
    date: string;
    time: LocalTime;
    type: '개인' | '집단';
    title: string;
    limit: number;
    currentParticipants: number;
    category?: string;
}
