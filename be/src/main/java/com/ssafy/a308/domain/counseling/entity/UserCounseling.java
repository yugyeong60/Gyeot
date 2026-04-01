package com.ssafy.a308.domain.counseling.entity;

import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import com.ssafy.a308.global.common.exception.CustomException;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 청소년 상담 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "user_counseling_tb")
public class UserCounseling extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_counseling_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "youth_fk", nullable = false)
    private YouthProfile youth;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "counseling_fk", nullable = false)
    private Counseling counseling;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private WorriedCategory category;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private UserCounselingStatus status;

    // 상담 입장
    public void enter() {
        if (this.status != UserCounselingStatus.APPROVED) {
            throw new CustomException(ErrorCode.COUNSELING_PARTICIPATION_FORBIDDEN);
        }
    }

    // 상담 퇴장
    public void leave() {
        // (추후 WebSocket / Session 연동 시 확장)
    }

    // 상담 예약 승인
    public void approve() {
        if (this.status != UserCounselingStatus.WAITING) {
            throw new CustomException(ErrorCode.APPLICATION_STATUS_INVALID);
        }
        this.status = UserCounselingStatus.APPROVED;
    }

    // 상담 예약 거절
    public void reject() {
        if (this.status != UserCounselingStatus.WAITING) {
            throw new CustomException(ErrorCode.APPLICATION_STATUS_INVALID);
        }
        this.status = UserCounselingStatus.REJECTED;
    }


    // 예약 생성
    public static UserCounseling create(
            YouthProfile youth,
            Counseling counseling,
            WorriedCategory category,
            String description
    ) {
        UserCounseling userCounseling = new UserCounseling();
        userCounseling.youth = youth;
        userCounseling.counseling = counseling;
        userCounseling.category = category;
        userCounseling.description = description;
        userCounseling.status = UserCounselingStatus.WAITING;
        return userCounseling;
    }
}
