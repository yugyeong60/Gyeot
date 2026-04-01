package com.ssafy.a308.domain.record.repository;

import com.ssafy.a308.domain.record.entity.CounselingDiary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CounselingDiaryRepository extends JpaRepository<CounselingDiary, Long> {

    Optional<CounselingDiary> findByCounselingIdAndYouthId(Long counselingId, Long youthId);

    boolean existsByCounselingIdAndYouthId(Long counselingId, Long youthId);
}