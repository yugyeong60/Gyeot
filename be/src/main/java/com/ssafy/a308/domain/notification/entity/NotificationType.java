package com.ssafy.a308.domain.notification.entity;

public enum NotificationType {
    NEW_APPLICATION,       // 상담사에게: 새 신청 도착
    APPLICATION_ACCEPTED,  // 청소년에게: 신청 승낙
    APPLICATION_REJECTED   // 청소년에게: 신청 거절
}