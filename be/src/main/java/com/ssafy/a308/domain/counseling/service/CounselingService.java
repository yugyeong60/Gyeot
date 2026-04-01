package com.ssafy.a308.domain.counseling.service;

import com.ssafy.a308.domain.counseling.dto.request.CreateGroupCounselingRequest;
import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.entity.CounselingStatus;
import com.ssafy.a308.domain.counseling.entity.CounselingType;
import com.ssafy.a308.domain.counseling.entity.UserCounselingStatus;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import java.time.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CounselingService {

    private final CounselingRepository counselingRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final CounselorProfileRepository counselorProfileRepository;

    public void open(Long counselingId, Long userId) {
        Counseling counseling = getCounseling(counselingId);
        CounselorProfile counselor = getCounselor(userId);

        validateOwnership(counseling, counselor);
        validateReadyStatus(counseling);
        validateApprovedReservationExists(counselingId);

        counseling.start();
    }

    public void close(Long counselingId, Long userId) {
        Counseling counseling = getCounseling(counselingId);
        CounselorProfile counselor = getCounselor(userId);

        validateOwnership(counseling, counselor);
        validateInProgressStatus(counseling);

        counseling.complete();
    }

    public void createNextWeekIndividualCounselings() {
        List<CounselorProfile> counselors = counselorProfileRepository.findAll();

        LocalDate nextMonday = LocalDate.now()
                .with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        LocalDate nextFriday = nextMonday.plusDays(4);

        List<LocalTime> timeSlots = getDefaultIndividualTimeSlots();

        for (CounselorProfile counselor : counselors) {
            createIndividualCounselingsByDateRange(
                    counselor,
                    nextMonday,
                    nextFriday,
                    timeSlots
            );
        }
    }

    // 집단 상담 생성 (집단상담 = 시작시간 기준 2시간 고정)
    public void createGroupCounseling(
            Long userId,
            CreateGroupCounselingRequest request
    ) {
        CounselorProfile counselor = getCounselor(userId);

        // 집단상담은 시작시간만 저장 (종료시간 = +2시간 규칙)
        LocalTime startTime = request.getTime();

        counselingRepository.save(
                Counseling.createGroup(
                        counselor,
                        request.getTitle(),
                        request.getCategory(),
                        request.getDate(),
                        startTime,   // 시작시간만 저장
                        request.getLimit()
                )
        );
    }

    private Counseling getCounseling(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }

    private CounselorProfile getCounselor(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_NOT_FOUND));
    }

    private void validateOwnership(Counseling counseling, CounselorProfile counselor) {
        if (!counseling.isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_MANAGE_FORBIDDEN);
        }
    }

    private void validateReadyStatus(Counseling counseling) {
        if (counseling.getStatus() != CounselingStatus.READY) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_READY);
        }
    }

    private void validateInProgressStatus(Counseling counseling) {
        if (counseling.getStatus() != CounselingStatus.IN_PROGRESS) {
            throw new CustomException(ErrorCode.COUNSELING_NOT_IN_PROGRESS);
        }
    }

    private void validateApprovedReservationExists(Long counselingId) {
        boolean exists = userCounselingRepository.existsByCounselingIdAndStatus(
                counselingId,
                UserCounselingStatus.APPROVED
        );

        if (!exists) {
            throw new CustomException(ErrorCode.COUNSELING_NO_APPROVED_RESERVATION);
        }
    }

    private void createIndividualCounselingsByDateRange(
            CounselorProfile counselor,
            LocalDate startDate,
            LocalDate endDate,
            List<LocalTime> timeSlots
    ) {
        LocalDate date = startDate;

        while (!date.isAfter(endDate)) {
            if (isWeekday(date)) {
                createIndividualCounselingsByDate(
                        counselor,
                        date,
                        timeSlots
                );
            }
            date = date.plusDays(1);
        }
    }

    private void createIndividualCounselingsByDate(
            CounselorProfile counselor,
            LocalDate date,
            List<LocalTime> timeSlots
    ) {
        boolean exists = counselingRepository
                .existsByCounselorIdAndDateAndType(
                        counselor.getId(),
                        date,
                        CounselingType.INDIVIDUAL
                );

        if (exists) return;

        for (LocalTime time : timeSlots) {
            counselingRepository.save(
                    Counseling.createIndividual(counselor, date, time)
            );
        }
    }

    private List<LocalTime> getDefaultIndividualTimeSlots() {
        return List.of(
                LocalTime.of(9, 0),
                LocalTime.of(11, 0),
                LocalTime.of(14, 0),
                LocalTime.of(16, 0)
        );
    }

    private boolean isWeekday(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        return day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY;
    }
}
