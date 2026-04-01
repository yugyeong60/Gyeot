package com.ssafy.a308.domain.counseling.service;

import com.ssafy.a308.domain.counseling.dto.request.ApplyGroupCounselingRequest;
import com.ssafy.a308.domain.counseling.dto.request.ApplyIndividualCounselingRequest;
import com.ssafy.a308.domain.counseling.entity.*;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
import com.ssafy.a308.domain.notification.service.NotificationService;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Transactional
public class CounselingApplyService {

    private final CounselingRepository counselingRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final YouthProfileRepository youthProfileRepository;
    private final NotificationService notificationService;

    // 개인 상담 신청
    public void applyIndividual(Long userId, ApplyIndividualCounselingRequest request) {

        Counseling counseling = getCounseling(request.getCounselingId());
        YouthProfile youth = getYouth(userId);

        validateIndividualCounseling(counseling);
        validateIndividualAlreadyApplied(counseling);

        UserCounseling userCounseling = UserCounseling.create(
                youth,
                counseling,
                request.getCategory(),
                request.getDescription()
        );

        userCounselingRepository.save(userCounseling);

        // 상담사한테 알림 전송
        notificationService.notifyCounselorNewApplication(userCounseling);
    }

    // 집단 상담 신청
    public void applyGroup(Long userId, ApplyGroupCounselingRequest request) {

        Counseling counseling = getCounseling(request.getCounselingId());
        YouthProfile youth = getYouth(userId);

        validateGroupCounseling(counseling);
        validateGroupAlreadyApplied(counseling, youth);
        validateGroupCapacity(counseling);

        UserCounseling userCounseling = UserCounseling.create(
                youth,
                counseling,
                null,
                request.getDescription()
        );
        userCounselingRepository.save(userCounseling);

        //상담사에게 알림 전송
        notificationService.notifyCounselorNewApplication(userCounseling);
    }

    // ========== 공통 ==========
    // counseling 조회
    private Counseling getCounseling(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }

    // youth 조회
    private YouthProfile getYouth(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_NOT_FOUND));
    }

    // ========== 개인 상담 ==========
    // 상담 유형 & 신청 가능 여부 검증
    private void validateIndividualCounseling(Counseling counseling) {
        if (counseling.getType() != CounselingType.INDIVIDUAL) {
            throw new CustomException(ErrorCode.INVALID_COUNSELING_TYPE);
        }

        if (counseling.getStatus() != CounselingStatus.READY) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_APPLICABLE);
        }
    }

    // 동일 상담 이전 신청 여부 검증
    private void  validateIndividualAlreadyApplied(Counseling counseling) {
        if (userCounselingRepository.existsByCounselingId(counseling.getId())) {
            throw new CustomException(ErrorCode.APPLICATION_ALREADY_APPLIED);
        }
    }

    // ========== 집단 상담 ==========
    // 상담 유형 & 신청 가능 여부 검증
    private void validateGroupCounseling(Counseling counseling) {
        if (counseling.getType() != CounselingType.GROUP) {
            throw new CustomException(ErrorCode.INVALID_COUNSELING_TYPE);
        }

        if (counseling.getStatus() != CounselingStatus.READY) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_APPLICABLE);
        }
    }

    // 동일 상담 이전 신청 여부 검증
    private void validateGroupAlreadyApplied(Counseling counseling, YouthProfile youth) {
        if (userCounselingRepository.existsByCounselingIdAndYouthId(
                counseling.getId(), youth.getId())) {
            throw new CustomException(ErrorCode.APPLICATION_ALREADY_APPLIED);
        }
    }

    // 정원 초과 여부 검증
    private void validateGroupCapacity(Counseling counseling) {
        long appliedCount = userCounselingRepository.countByCounselingId(counseling.getId());
        if (appliedCount >= counseling.getLimit()) {
            throw new CustomException(ErrorCode.COUNSELING_FULL);
        }
    }
}
