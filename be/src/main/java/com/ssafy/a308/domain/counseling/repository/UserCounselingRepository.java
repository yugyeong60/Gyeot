package com.ssafy.a308.domain.counseling.repository;

import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.counseling.entity.UserCounselingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserCounselingRepository
        extends JpaRepository<UserCounseling, Long> {

    // 개인 상담 - 이미 신청된 내역 존재 여부
    boolean existsByCounselingId(Long counselingId);

    // 개인 상담 - 이미 승인된 신청 존재 여부
    boolean existsByCounselingIdAndStatus(
            Long counselingId,
            UserCounselingStatus status
    );

    // 집단 상담 - 승인(APPROVED)된 신청 인원 수
    @Query("""
            select count(uc)
            from UserCounseling uc
            where uc.counseling.id = :counselingId
                and uc.status = com.ssafy.a308.domain.counseling.entity.UserCounselingStatus.APPROVED
    """)
    long countByCounselingId(@Param("counselingId") Long counselingId);

    // 승인된 신청 목록 조회
    List<UserCounseling> findByCounselingIdAndStatus(
            Long counselingId,
            UserCounselingStatus status
    );

    // 집단 상담 - 동일 청소년 중복 신청 방지
    boolean existsByCounselingIdAndYouthId(
            Long counselingId,
            Long youthId
    );

    // 청소년 - 완료한 상담 내역 조회
    @Query("""
            select uc
            from UserCounseling uc
            join uc.counseling c
            where uc.youth.id = :youthId
                and c.status = com.ssafy.a308.domain.counseling.entity.CounselingStatus.COMPLETED
                and c.isConducted = true
    """)
    List<UserCounseling> findConductedCompletedByYouthId(@Param("youthId") Long youthId);

    @Query("""
            SELECT uc
            FROM UserCounseling uc
            JOIN uc.counseling c
            WHERE uc.youth.id = :youthId
                AND uc.status <> :status
                AND (
                    c.date > :today
                OR (c.date = :today AND c.time > :now)
                )
            ORDER BY uc.createdAt DESC
    """)
    List<UserCounseling> findUpcomingByYouthIdAndStatusNot(
            @Param("youthId") Long youthId,
            @Param("status") UserCounselingStatus status,
            @Param("today") LocalDate today,
            @Param("now") LocalTime now
    );

    Optional<UserCounseling> findByYouthIdAndCounselingId(
            Long youthId,
            Long counselingId
    );

}
