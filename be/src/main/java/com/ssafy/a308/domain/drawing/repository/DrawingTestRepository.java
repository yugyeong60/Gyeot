package com.ssafy.a308.domain.drawing.repository;

import com.ssafy.a308.domain.drawing.entity.DrawingTest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DrawingTestRepository extends JpaRepository<DrawingTest, Long> {
    List<DrawingTest> findByYouth_UserIdOrderByCreatedAtDesc(Long userId);
}