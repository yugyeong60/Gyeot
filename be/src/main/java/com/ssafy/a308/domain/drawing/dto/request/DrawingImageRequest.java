package com.ssafy.a308.domain.drawing.dto.request;

import com.ssafy.a308.domain.drawing.entity.DrawingType;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class DrawingImageRequest {

    @NotNull(message = "그림 타입은 필수입니다.")
    private DrawingType type;
    private String content;
}