package com.ssafy.a308.domain.counseling.entity;

/** 상담 예약 진행 상황 */

public enum CounselingStatus {
    READY,          // 상담 시작 전
    IN_PROGRESS,    // 상담사가 방 오픈 -> 상담 진행중
    COMPLETED,      // 상담사가 방 닫음 -> 정상 종료
    EXPIRED         // 노쇼, 시간초과, 미진행
}
