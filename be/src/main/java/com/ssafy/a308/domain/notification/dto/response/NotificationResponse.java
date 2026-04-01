package com.ssafy.a308.domain.notification.dto.response;

import com.ssafy.a308.domain.notification.entity.Notification;
import com.ssafy.a308.domain.notification.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class NotificationResponse {

    private Long notificationId;
    private NotificationType type;
    private String title;
    private String content;
    private Long relatedCounselingId;
    private Boolean isRead;
    private LocalDateTime createdAt;

    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getContent(),
                notification.getRelatedCounselingId(),
                notification.getStatus(),
                notification.getCreatedAt()
        );
    }
}