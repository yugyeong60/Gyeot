package com.ssafy.a308.domain.counseling.service;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.entity.CounselingStatus;
import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.notification.service.NotificationService;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 상담 예약 관리 - 승인 / 거절
 */
@Service
@RequiredArgsConstructor
@Transactional
public class CounselingManageService {

    private final UserCounselingRepository userCounselingRepository;
    private final CounselorProfileRepository counselorProfileRepository;
    private final NotificationService notificationService;

    // 상담 신청 승인
    public void approve(Long userId, Long userCounselingId) {
        CounselorProfile counselor = getCounselor(userId);
        UserCounseling userCounseling = getUserCounseling(userCounselingId);

        Counseling counseling = userCounseling.getCounseling();

        validateOwnership(counseling, counselor);
        validateCounselingReady(counseling);

        //승인 처리
        userCounseling.approve();

        //청소년에게 알림 전송
        notificationService.notifyTeenAccepted(userCounseling);
    }

    // 상담 신청 거절
    public void reject(Long userId, Long userCounselingId) {
        CounselorProfile counselor = getCounselor(userId);
        UserCounseling userCounseling = getUserCounseling(userCounselingId);

        validateOwnership(userCounseling.getCounseling(), counselor);

        //거절처리
        userCounseling.reject();

        //청소년에게 알림 전송
        notificationService.notifyTeenRejected(userCounseling);
    }

    // ===== 공통 조회 =====
    // 상담사 조회
    private CounselorProfile getCounselor(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_NOT_FOUND));
    }

    // 상담 예약 내역 조회
    private UserCounseling getUserCounseling(Long userCounselingId) {
        return userCounselingRepository.findById(userCounselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.APPLICATION_NOT_FOUND));
    }

    // ===== 검증 로직 =====
    // 상담사 본인 상담인지 검증
    private void validateOwnership(Counseling counseling, CounselorProfile counselor) {
        if (!counseling.isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_MANAGE_FORBIDDEN);
        }
    }

    // 상담 상태 검증
    private void validateCounselingReady(Counseling counseling) {
        if (counseling.getStatus() != CounselingStatus.READY) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_APPLICABLE);
        }
    }
}
