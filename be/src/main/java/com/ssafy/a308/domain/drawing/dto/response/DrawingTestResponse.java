package com.ssafy.a308.domain.drawing.dto.response;

import com.ssafy.a308.domain.drawing.entity.DrawingTest;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class DrawingTestResponse {
    private Long drawingTestId;
    private String result;            // 객체 분석 요약
    private String totalEvaluation;   // 종합 심리 평가 (추가)
    private List<DrawingImageResponse> images;
    private LocalDateTime createdAt;

    public static DrawingTestResponse from(DrawingTest drawingTest, List<DrawingImageResponse> images) {
        return DrawingTestResponse.builder()
                .drawingTestId(drawingTest.getId())
                .result(drawingTest.getResult())
                .totalEvaluation(drawingTest.getTotalEvaluation()) // 매핑 추가
                .images(images)
                .createdAt(drawingTest.getCreatedAt())
                .build();
    }
}