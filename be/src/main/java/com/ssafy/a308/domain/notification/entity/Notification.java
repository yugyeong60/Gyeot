package com.ssafy.a308.domain.notification.entity;

import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "notification_tb")
public class Notification extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_fk", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private NotificationType type;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "related_counseling_id")
    private Long relatedCounselingId;

    @Column(name = "status")
    private Boolean status;

    public static Notification create(User user, NotificationType type,
                                      String title, String content, Long relatedCounselingId) {
        Notification notification = new Notification();
        notification.user = user;
        notification.type = type;
        notification.title = title;
        notification.content = content;
        notification.relatedCounselingId = relatedCounselingId;
        notification.status = false;
        return notification;
    }

    public void markAsRead() {
        this.status = true;
    }
}