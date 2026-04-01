package com.ssafy.a308.domain.drawing.dto.response;

import com.ssafy.a308.domain.drawing.entity.DrawingTest;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class DrawingTestListResponse {

    private Long drawingTestId;
    private String text;
    private LocalDateTime createdAt;

    public static DrawingTestListResponse from(DrawingTest drawingTest) {
        return DrawingTestListResponse.builder()
                .drawingTestId(drawingTest.getId())
                .text(drawingTest.getCreatedAt().toLocalDate() + " HTP 결과입니다.")
                .createdAt(drawingTest.getCreatedAt())
                .build();
    }
}