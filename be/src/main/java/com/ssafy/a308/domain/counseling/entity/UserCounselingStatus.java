package com.ssafy.a308.domain.counseling.entity;

/** 상담 예약 진행 상황 */

public enum UserCounselingStatus {
    WAITING,        // 승인 대기중
    APPROVED,       // 승인 완료
    REJECTED        // 승인거절
}
