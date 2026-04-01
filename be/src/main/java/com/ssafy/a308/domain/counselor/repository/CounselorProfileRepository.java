package com.ssafy.a308.domain.counselor.repository;

import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CounselorProfileRepository extends JpaRepository<CounselorProfile, Long> {
    Optional<CounselorProfile> findByUserId(Long userId);
}
