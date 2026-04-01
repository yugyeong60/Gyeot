package com.ssafy.a308.domain.notification.service;

import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.notification.entity.Notification;
import com.ssafy.a308.domain.notification.entity.NotificationType;
import com.ssafy.a308.domain.notification.repository.NotificationRepository;
import com.ssafy.a308.domain.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    /**
     * 청소년이 신청했을 때 → 상담사에게 알림
     */
    @Transactional
    public void notifyCounselorNewApplication(UserCounseling userCounseling) {
        User counselorUser = userCounseling
                .getCounseling()
                .getCounselor()
                .getUser();

        String teenNickname = userCounseling
                .getYouth()
                .getNickname();

        Notification notification = Notification.create(
                counselorUser,
                NotificationType.NEW_APPLICATION,
                "새로운 상담 신청",
                teenNickname + "님이 상담을 신청하셨습니다",
                userCounseling.getId()
        );
        notificationRepository.save(notification);
    }

    /**
     * 상담사가 승낙했을 때 → 청소년에게 알림
     */
    @Transactional
    public void notifyTeenAccepted(UserCounseling userCounseling) {
        User teenUser = userCounseling
                .getYouth()
                .getUser();

        Notification notification = Notification.create(
                teenUser,
                NotificationType.APPLICATION_ACCEPTED,
                "상담 신청 승낙",
                "귀하의 상담 신청이 승낙되었습니다",
                userCounseling.getId()
        );
        notificationRepository.save(notification);
    }

    /**
     * 상담사가 거절했을 때 → 청소년에게 알림
     */
    @Transactional
    public void notifyTeenRejected(UserCounseling userCounseling) {
        User teenUser = userCounseling
                .getYouth()
                .getUser();

        Notification notification = Notification.create(
                teenUser,
                NotificationType.APPLICATION_REJECTED,
                "상담 신청 거절",
                "귀하의 상담 신청이 거절되었습니다",
                userCounseling.getId()
        );
        notificationRepository.save(notification);
    }

    /**
     * 내 알림 목록 조회 (전체, 최신순)
     */
    @Transactional(readOnly = true)
    public List<Notification> getMyNotifications(Long userId) {
        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    /**
     * 내 안읽은 알림 개수 조회
     */
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository
                .countByUserIdAndStatusFalse(userId);
    }

    /**
     * 내 알림 전체 읽음 처리
     */
    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unreadNotifications = notificationRepository
                .findByUserIdAndStatusFalse(userId);

        unreadNotifications.forEach(Notification::markAsRead);
    }

    /**
     * 안읽은 알림 목록 조회 (최신순)
     */
    @Transactional(readOnly = true)
    public List<Notification> getMyUnreadNotifications(Long userId) {
        return notificationRepository
                .findByUserIdAndStatusFalseOrderByCreatedAtDesc(userId);
    }

    /**
     * 알림 하나 읽음 처리
     */
    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("알림을 찾을 수 없습니다."));

        // 본인의 알림인지 확인
        if (!notification.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("본인의 알림만 읽음 처리할 수 있습니다.");
        }

        notification.markAsRead();
    }
}