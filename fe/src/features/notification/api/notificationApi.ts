import { apiClient } from '@/lib/axios';
import type { CounselingRequestNotification } from '@/types/notification';

// 1. 알림 목록 조회
export const getNotifications = async (): Promise<CounselingRequestNotification[]> => {
    try {
        const response = await apiClient.get('/notification');
        const list = response.data.data;
        if (!Array.isArray(list)) return [];

        // Map backend response to Frontend Type
        return list.map((item: any) => ({
            notificationId: item.notificationId,
            receiverId: '', // Not used in UI
            title: item.title,
            content: item.content,
            isRead: item.isRead,
            createdAt: item.createdAt,
            relatedCounselingId: item.relatedCounselingId,
            applicationStatus: item.applicationStatus, // Map Backend Field
            type: item.type
        }));
    } catch (error) {
        console.error('Failed to fetch notifications:', error);
        return [];
    }
};

export const getUnreadNotifications = async (): Promise<CounselingRequestNotification[]> => {
    try {
        const response = await apiClient.get('/notification/unread');
        const list = response.data.data;
        if (!Array.isArray(list)) return [];

        return list.map((item: any) => ({
            notificationId: item.notificationId,
            receiverId: '',
            title: item.title,
            content: item.content,
            isRead: item.isRead,
            createdAt: item.createdAt,
            relatedCounselingId: item.relatedCounselingId,
            applicationStatus: item.applicationStatus,
            type: item.type
        }));
    } catch (error) {
        console.error('Failed to fetch unread notifications:', error);
        return [];
    }
};

// 2. 알림 읽음 처리
export const markAsRead = async (notificationId: number): Promise<void> => {
    await apiClient.patch(`/notification/read/${notificationId}`);
};

// 3. 상담 승인
export const approveCounseling = async (userCounselingId: number): Promise<void> => {
    await apiClient.post(`/counseling-application/manage/${userCounselingId}/approve`);
};

// 4. 상담 거절
export const rejectCounseling = async (userCounselingId: number): Promise<void> => {
    // Current backend reject API doesn't take body
    // CounselingManageController: reject(@PathVariable Long userCounselingId)
    await apiClient.post(`/counseling-application/manage/${userCounselingId}/reject`);
};

// 5. 읽은 알림만 삭제 (서버 API: /read-all creates READ status)
export const clearReadNotifications = async (): Promise<void> => {
    await apiClient.patch('/notification/read-all');
};
