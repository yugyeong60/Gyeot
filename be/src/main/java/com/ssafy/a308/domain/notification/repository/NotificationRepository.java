package com.ssafy.a308.domain.notification.repository;

import com.ssafy.a308.domain.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // 특정 유저의 전체 알림 조회 (최신순)
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    // 특정 유저의 미읽은 알림 조회
    List<Notification> findByUserIdAndStatusFalse(Long userId);

    // 특정 유저의 미읽은 알림 개수
    long countByUserIdAndStatusFalse(Long userId);

    List<Notification> findByUserIdAndStatusFalseOrderByCreatedAtDesc(Long userId);
}