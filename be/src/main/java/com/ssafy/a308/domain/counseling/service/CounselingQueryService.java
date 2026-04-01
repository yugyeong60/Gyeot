package com.ssafy.a308.domain.counseling.service;

import com.ssafy.a308.domain.counseling.dto.response.ApprovedYouthResponse;
import com.ssafy.a308.domain.counseling.dto.response.CounselingResponse;
import com.ssafy.a308.domain.counseling.dto.response.MyCounselingResponse;
import com.ssafy.a308.domain.counseling.entity.Counseling;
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

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
상담 조회 담당 서비스
 */

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CounselingQueryService {

    private final CounselingRepository counselingRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final CounselorProfileRepository counselorProfileRepository;
    private final YouthProfileRepository youthProfileRepository;

    // ================= 공통 =================

    private CounselingResponse toResponse(Counseling counseling) {
        long currentParticipants =
                userCounselingRepository.countByCounselingId(counseling.getId());
        return CounselingResponse.from(counseling, currentParticipants);
    }

    // ================= 청소년 =================

    // 개인 상담 예약 가능 리스트
    public List<CounselingResponse> getAvailableIndividualCounselings(
            Long counselorId,
            LocalDate date
    ) {
        CounselorProfile counselor = counselorProfileRepository.findById(counselorId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_NOT_FOUND));

        return counselingRepository
                .findAvailableIndividualByCounselorAndDate(
                        counselor.getId(),
                        date
                )
                .stream()
                .map(c -> CounselingResponse.from(c, 0L))
                .toList();
    }


    // 전체 집단 상담 리스트 (현재 날짜 + 현재 시간 이후만)
    public List<CounselingResponse> getGroupCounselings() {
        return counselingRepository
                .findGroupReadyUpcoming(
                        LocalDate.now(),
                        LocalTime.now()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // 마이페이지 - 완료한 상담
    public List<MyCounselingResponse> getYouthCompletedCounselings(Long userId) {
        YouthProfile youth = getYouth(userId);

        return userCounselingRepository
                .findConductedCompletedByYouthId(youth.getId())
                .stream()
                .map(MyCounselingResponse::from)
                .toList();
    }

    // 마이페이지 - 전체 예약 내역 (거절 제외, 현재 시간 이후 상담만)
    public List<MyCounselingResponse> getYouthCounselings(Long userId) {
        YouthProfile youth = getYouth(userId);

        return userCounselingRepository
                .findUpcomingByYouthIdAndStatusNot(
                        youth.getId(),
                        UserCounselingStatus.REJECTED,
                        LocalDate.now(),
                        LocalTime.now()
                )
                .stream()
                .map(MyCounselingResponse::from)
                .toList();
    }

    // ================= 상담사 =================

    // 승인된 학생 목록
    public List<ApprovedYouthResponse> getApprovedYouthList(
            Long userId,
            Long counselingId
    ) {
        CounselorProfile counselor = getCounselor(userId);
        Counseling counseling = getCounseling(counselingId);

        if (!counseling.isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_MANAGE_FORBIDDEN);
        }

        return userCounselingRepository
                .findByCounselingIdAndStatus(
                        counselingId,
                        UserCounselingStatus.APPROVED
                )
                .stream()
                .map(ApprovedYouthResponse::from)
                .toList();
    }

    // 완료 상담
    public List<CounselingResponse> getCompletedCounselings(Long userId) {
        CounselorProfile counselor = getCounselor(userId);

        return counselingRepository.findCompletedByCounselor(counselor.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 진행중 상담
    public List<CounselingResponse> getOngoingCounselings(Long userId) {
        CounselorProfile counselor = getCounselor(userId);

        return counselingRepository.findOngoingByCounselor(counselor.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ================= 공통 조회 =================

    private CounselorProfile getCounselor(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_NOT_FOUND));
    }

    private YouthProfile getYouth(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_NOT_FOUND));
    }

    private Counseling getCounseling(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }
}
