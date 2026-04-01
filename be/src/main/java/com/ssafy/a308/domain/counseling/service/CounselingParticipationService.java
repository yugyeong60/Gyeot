package com.ssafy.a308.domain.counseling.service;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.entity.CounselingStatus;
import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.counseling.entity.UserCounselingStatus;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CounselingParticipationService {

    private final CounselingRepository counselingRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final YouthProfileRepository youthProfileRepository;
    private final CounselorProfileRepository counselorProfileRepository;

    // 청소년 입장
    public void enter(Long userId, Long counselingId) {
        Counseling counseling = getCounseling(counselingId);
        validateInProgress(counseling);

        YouthProfile youth = getYouth(userId);
        UserCounseling userCounseling = getUserCounseling(youth.getId(), counselingId);

        if (userCounseling.getStatus() != UserCounselingStatus.APPROVED) {
            throw new CustomException(ErrorCode.COUNSELING_PARTICIPATION_FORBIDDEN);
        }

        userCounseling.enter();
    }

    // 청소년 퇴장
    public void leave(Long userId, Long counselingId) {
        YouthProfile youth = getYouth(userId);
        UserCounseling userCounseling = getUserCounseling(youth.getId(), counselingId);

        userCounseling.leave();
    }

    // 상담사 입장
    public void counselorEnter(Long userId, Long counselingId) {
        CounselorProfile counselor = getCounselor(userId);
        Counseling counseling = getCounseling(counselingId);

        validateOwnership(counseling, counselor);
        validateInProgress(counseling);
    }

    // ===== 공통 조회 =====
    // 상담 조회
    private Counseling getCounseling(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }

    // 청소년 조회
    private YouthProfile getYouth(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_NOT_FOUND));
    }

    // 상담사 조회
    private CounselorProfile getCounselor(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_NOT_FOUND));
    }

    // 상담 신청 내역 유무 조회
    private UserCounseling getUserCounseling(Long youthId, Long counselingId) {
        return userCounselingRepository
                .findByYouthIdAndCounselingId(youthId, counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.APPLICATION_NOT_FOUND));
    }

    // ===== 검증 로직 =====
    // 본인 상담인지 여부 검증
    private void validateOwnership(Counseling counseling, CounselorProfile counselor) {
        if (!counseling.isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_MANAGE_FORBIDDEN);
        }
    }

    // 상담이 진행중인지 검증
    private void validateInProgress(Counseling counseling) {
        if (counseling.getStatus() != CounselingStatus.IN_PROGRESS) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_OPEN);
        }
    }
}
