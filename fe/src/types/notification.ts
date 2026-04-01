// 알림 타입 정의
export interface Notification {
    notificationId: number;
    receiverId: string; // 수신 유저 ID (상담사)
    title: string; // 알림 제목
    content: string; // 상세 내용
    isRead: boolean; // 읽음 여부
    createdAt: string; // 발생 일시 (DATETIME)
    updatedAt?: string; // 수정 일시
}

// 상담 신청 알림 (확장)
export interface CounselingRequestNotification extends Notification {
    relatedCounselingId: number; // 신청 ID (UserCounseling ID)
    applicationStatus?: string; // WAITING, APPROVED, REJECTED (Backend provided)
    type: 'NEW_APPLICATION' | 'APPLICATION_ACCEPTED' | 'APPLICATION_REJECTED';
    // Back-end response doesn't give detailed info like name/date/time in the notification itself directly?
    // NotificationResponse.java: notificationId, type, title, content, relatedCounselingId, isRead, createdAt.
    // So 'youthName', 'requestDate' etc are NOT in `NotificationResponse`.
    // We must parse them from 'content' or just display 'content'.
}
