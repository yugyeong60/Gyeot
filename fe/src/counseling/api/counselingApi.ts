import { apiClient } from '@/lib/axios';
import { type CounselingSession, type GroupCreateData, type MyCounselingResponse } from '@/types/counselor';
import { format } from 'date-fns';

// 1. 카테고리 매핑 설정
const TO_BACKEND_CATEGORY: Record<string, string> = {
    'academic': 'CAREER',
    'relationship': 'INTERPERSONAL',
    'family': 'FAMILY',
    'emotion': 'MENTAL_HEALTH',
    'personality': 'PERSONALITY',
    'school': 'SCHOOL_ADAPTATION',
    'addiction': 'LIFESTYLE',
    'internet': 'INTERNET_USAGE',
    'sexuality': 'SEXUALITY',
    'delinquency': 'DELINQUENCY',
    'labor': 'LABOR',
    'other': 'OTHERS'
};

const FROM_BACKEND_CATEGORY: Record<string, string> = Object.entries(TO_BACKEND_CATEGORY).reduce((acc, [k, v]) => {
    acc[v] = k;
    return acc;
}, {} as Record<string, string>);

/**
 * 시간 포맷 헬퍼 (LocalTime 배열 또는 문자열 대응)
 * [14, 0] -> "14:00" | "14:00:00" -> "14:00"
 */
const formatTime = (time: any): string => {
    if (!time) return '';
    if (Array.isArray(time)) {
        const hour = time[0].toString().padStart(2, '0');
        const minute = time[1].toString().padStart(2, '0');
        return `${hour}:${minute}`;
    }
    if (typeof time === 'string') {
        return time.substring(0, 5);
    }
    return '';
};

/**
 * 2. 집단 상담 목록 조회 (Youth & Counselor 공용)
 * 백엔드 DTO(CounselingResponse)의 필드명을 프론트엔드 타입에 맞게 매핑합니다.
 */
export const getGroupSessions = async (): Promise<CounselingSession[]> => {
    try {
        const response = await apiClient.get('/counseling/group');
        const list = response.data.data;

        if (!Array.isArray(list)) return [];

        return list.map((item: any) => {
            const start = formatTime(item.startTime);
            const end = formatTime(item.endTime);

            return {
                counselingId: item.counselingId,
                // 백엔드: counselorNickname -> 프론트: counselorName
                counselorName: item.counselorNickname || '상담사',
                // 백엔드: url -> 프론트: counselorProfileImage
                counselorProfileImage: item.url || '',
                counselorId: String(item.counselorId || ''),
                type: 'GROUP',
                category: item.category ? (FROM_BACKEND_CATEGORY[item.category] || item.category) : undefined,
                title: item.title || '제목 없음',
                date: item.date,
                startTime: start,
                endTime: end,
                time: `${start} - ${end}`,
                description: '', // 현재 CounselingResponse DTO에는 description이 없음
                status: item.status as any,
                limit: item.limit || 0,
                currentParticipants: item.currentParticipants || 0,
                createdAt: ''
            };
        });
    } catch (error) {
        console.error('Failed to fetch group sessions:', error);
        return [];
    }
};

/**
 * 3. 집단 상담 생성 (Counselor)
 */
export const createGroupCounseling = async (data: GroupCreateData): Promise<void> => {
    const payload = {
        title: data.title,
        category: null,
        date: data.date ? format(data.date, 'yyyy-MM-dd') : '',
        time: data.startTime, // LocalTime format (HH:mm)
        limit: data.limit
    };
    await apiClient.post('/counseling/group', payload);
};

/**
 * 4. 집단 상담 신청 (Youth)
 */
export const applyGroupSession = async (counselingId: number, description?: string): Promise<void> => {
    await apiClient.post('/counseling-application/group', {
        counselingId: counselingId,
        description: description || '집단 상담 참여 신청'
    });
};

/**
 * 5. 내 집단 상담 목록 조회 (Counselor)
 */
export const getMyGroupSessions = async (): Promise<CounselingSession[]> => {
    return getGroupSessions();
};

/**
 * 6. 집단 상담 상세 조회 (Helper)
 */
export const getGroupSessionDetail = async (id: number): Promise<CounselingSession | null> => {
    const sessions = await getGroupSessions();
    return sessions.find(s => s.counselingId === id) || null;
};

/**
 * 7. 내 상담 내역 조회 (Youth)
 */
export const getMyCounselingHistory = async (): Promise<MyCounselingResponse[]> => {
    try {
        const response = await apiClient.get('/counseling/youth');
        const list = response.data.data;
        if (!Array.isArray(list)) return [];

        return list.map((item: any) => ({
            ...item,
            title: item.title || '상담 제목 없음',
            time: item.time || `${item.startTime || '00:00'}-${item.endTime || '00:00'}`
        }));
    } catch (error) {
        console.error('Failed to fetch my history:', error);
        return [];
    }
};

/**
 * 8. 예약 가능한 개인 상담 슬롯 조회 (Youth)
 */
export interface IndividualSpot {
    counselingId: number;
    title: string;
    counselorNickname: string;
    date: string;       // YYYY-MM-DD
    startTime: string;  // HH:mm:ss
    endTime: string;    // HH:mm:ss
    status: string;
}

export const getAvailableIndividualCounselings = async (counselorId: number, date: string): Promise<IndividualSpot[]> => {
    try {
        const response = await apiClient.get('/counseling/youth/individual', {
            params: { counselorId, date }
        });
        return response.data.data || [];
    } catch (error) {
        console.error('Failed to fetch available individual spots:', error);
        return [];
    }
};

/**
 * 9. 개인 상담 신청 (Youth)
 */
export const applyIndividualCounseling = async (counselingId: number, category: string, description: string): Promise<void> => {
    const backendCategory = TO_BACKEND_CATEGORY[category] || 'OTHERS';

    await apiClient.post('/counseling-application/individual', {
        counselingId,
        category: backendCategory,
        description
    });
};

/**
 * 10. 상담실 개설 (Counselor)
 */
export const openCounseling = async (counselingId: number): Promise<void> => {
    await apiClient.post(`/counseling/${counselingId}/open`);
};