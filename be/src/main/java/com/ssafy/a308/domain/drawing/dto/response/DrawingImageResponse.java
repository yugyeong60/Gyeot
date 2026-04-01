package com.ssafy.a308.domain.drawing.dto.response;

import com.ssafy.a308.domain.drawing.entity.DrawingImage;
import com.ssafy.a308.domain.drawing.entity.DrawingType;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DrawingImageResponse {
    private Long imageId;
    private DrawingType type;
    private String url;
    private String content; // 추가된 필드

    public static DrawingImageResponse from(DrawingImage drawingImage) {
        return DrawingImageResponse.builder()
                .imageId(drawingImage.getId())
                .type(drawingImage.getType())
                .url(drawingImage.getUrl())
                .content(drawingImage.getContent()) // 매핑 추가
                .build();
    }
}