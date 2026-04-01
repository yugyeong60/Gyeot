package com.ssafy.a308.domain.record.repository;

import com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse;
import com.ssafy.a308.domain.record.entity.CounselingNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CounselingNoteRepository extends JpaRepository<CounselingNote, Long> {

//    counselor + youth + counseling
    @Query("""
        select new com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse(
            n.id,
            c.id,
            y.id,
            c.date,
            y.nickname,
            c.title
        )   
        from CounselingNote n
        join n.counseling c
        join n.youth y
        where n.counselor.id = :counselorId
        order by c.date desc, n.id desc
    """)
    List<CounselingNoteListResponse> findListByCounselor(@Param("counselorId") Long counselorId);

//    counselor + youth
    @Query("""
        select new com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse(
            n.id,
            c.id,
            y.id,
            c.date,
            y.nickname,
            c.title
        )
        from CounselingNote n
        join n.counseling c
        join n.youth y
        where n.counselor.id = :counselorId
          and y.id = :youthId
        order by c.date desc, n.id desc
    """)
    List<CounselingNoteListResponse> findListByCounselorAndYouth(
            @Param("counselorId") Long counselorId,
            @Param("youthId") Long youthId
    );

//    counselor + counseling
    @Query("""
        select new com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse(
            n.id,
            c.id,
            y.id,
            c.date,
            y.nickname,
            c.title
        )
        from CounselingNote n
        join n.counseling c
        join n.youth y
        where n.counselor.id = :counselorId
          and c.id = :counselingId
        order by c.date desc, n.id desc
    """)
    List<CounselingNoteListResponse> findListByCounselorAndCounseling(
            @Param("counselorId") Long counselorId,
            @Param("counselingId") Long counselingId
    );

//    counselor + youth + counseling
    @Query("""
        select new com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse(
            n.id,
            c.id,
            y.id,
            c.date,
            y.nickname,
            c.title
        )
        from CounselingNote n
        join n.counseling c
        join n.youth y
        where n.counselor.id = :counselorId
          and y.id = :youthId
          and c.id = :counselingId
        order by c.date desc, n.id desc
    """)
    List<CounselingNoteListResponse> findListByCounselorAndYouthAndCounseling(
            @Param("counselorId") Long counselorId,
            @Param("youthId") Long youthId,
            @Param("counselingId") Long counselingId
    );
}
