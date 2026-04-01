package com.ssafy.a308.domain.counseling.repository;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.entity.CounselingType;
import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface CounselingRepository
        extends JpaRepository<Counseling, Long> {

    @Query("""
            SELECT c
            FROM Counseling c
            WHERE c.type = com.ssafy.a308.domain.counseling.entity.CounselingType.GROUP
                AND c.status = com.ssafy.a308.domain.counseling.entity.CounselingStatus.READY
                AND (
                    c.date > :today
                    OR (c.date = :today AND c.time > :now)
                )
            ORDER BY c.date ASC, c.time ASC
    """)
    List<Counseling> findGroupReadyUpcoming(
            @Param("today") LocalDate today,
            @Param("now") LocalTime now
    );

    @Query("""
            select c
            from Counseling c
            where c.counselor.id = :counselorId
                and c.status = 'COMPLETED'
            order by c.date desc
    """)
    List<Counseling> findCompletedByCounselor(
            @Param("counselorId") Long counselorId
    );

    @Query("""
            select c
            from Counseling c
            where c.counselor.id = :counselorId
                and c.status in ('READY', 'IN_PROGRESS')
            order by c.date asc, c.time asc
    """)
    List<Counseling> findOngoingByCounselor(
            @Param("counselorId") Long counselorId
    );

    @Query("""
            select c
            from Counseling c
            where c.type = com.ssafy.a308.domain.counseling.entity.CounselingType.INDIVIDUAL
                and c.date = :date
                and c.counselor.id = :counselorId
                and not exists (
                    select 1
                    from UserCounseling uc
                    where uc.counseling.id = c.id
                        and uc.status = com.ssafy.a308.domain.counseling.entity.UserCounselingStatus.APPROVED
                )
    """)
    List<Counseling> findAvailableIndividualByCounselorAndDate(
            Long counselorId,
            LocalDate date
    );

    boolean existsByCounselorIdAndDateAndType(
            Long counselorId,
            LocalDate date,
            CounselingType type
    );


}
