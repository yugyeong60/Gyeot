package com.ssafy.a308.domain.drawing.repository;

import com.ssafy.a308.domain.drawing.entity.DrawingImage;
import com.ssafy.a308.domain.drawing.entity.DrawingTest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DrawingImageRepository extends JpaRepository<DrawingImage, Long> {
    List<DrawingImage> findByDrawingTest(DrawingTest drawingTest);
}