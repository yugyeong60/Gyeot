import type { Profile, ScheduleItem } from '@/types/counselor';
import { apiClient } from '@/lib/axios';
import {
    getCounselorProfile,
    getConfirmedSchedules
} from '@/features/mypage/counselor/api/mypageApi';

// ============================================
// 백엔드 API 연동
// ============================================

export async function getProfile(): Promise<Profile> {
    try {
        const counselorInfo = await getCounselorProfile();
        if (counselorInfo.qualificationCode === '1급 청소년 상담사') {
            counselorInfo.qualificationCode = 'CERTIFIED_YOUTH_COUNSELOR_1';
        }
        // 백엔드 Response를 Profile 타입으로 변환
        return {
            name: counselorInfo.name,
            nickname: counselorInfo.nickname,
            role: '상담사',
            qualificationCode: counselorInfo.qualificationCode || '', // Explicit mapping
            imageUrl: counselorInfo.url || '',
        };
    } catch (error) {
        console.error('[API Error] Failed to fetch counselor profile:', error);
        // Fallback: 기본값 반환
        return {
            name: '상담사',
            role: '상담사',
            qualificationCode: '',
            imageUrl: '',
        };
    }
}

export async function getWeeklySchedule(): Promise<ScheduleItem[]> {
    try {
        const schedules = await getConfirmedSchedules();

        // Schedule → ScheduleItem 변환
        return schedules.map(schedule => ({
            id: schedule.id,
            date: schedule.date,
            time: schedule.time,
            type: schedule.type === 'INDIVIDUAL' ? '개인' : '집단',
            title: schedule.category || '상담',
            limit: schedule.limit,
            currentParticipants: schedule.currentParticipants
        }));
    } catch (error) {
        console.error('[API Error] Failed to fetch weekly schedule:', error);
        return [];
    }
}

export async function getDetailedSchedule(date?: Date | null): Promise<ScheduleItem[]> {
    try {
        const schedules = await getConfirmedSchedules(date || undefined);

        // Schedule → ScheduleItem 변환
        return schedules.map(schedule => ({
            id: schedule.id,
            date: schedule.date,
            time: schedule.time,
            type: schedule.type === 'INDIVIDUAL' ? '개인' : '집단',
            title: schedule.category || '상담',
            limit: schedule.limit,
            currentParticipants: schedule.currentParticipants
        }));
    } catch (error) {
        console.error('[API Error] Failed to fetch detailed schedule:', error);
        return [];
    }
}

export async function updateProfile(profile: Profile, imageFile?: File): Promise<void> {
    try {
        const formData = new FormData();

        // Backend expects "request" part as JSON
        const requestData = {
            name: profile.name,
            nickname: profile.nickname,
            qualificationCode: profile.qualificationCode
        };

        formData.append('request', new Blob([JSON.stringify(requestData)], { type: 'application/json' }));

        if (imageFile) {
            formData.append('image', imageFile);
        }

        await apiClient.put('/counselor/info', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

    } catch (error) {
        console.error('[API Error] Failed to update counselor profile:', error);
        throw error;
    }
}

