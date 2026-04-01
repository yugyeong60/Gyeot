package com.ssafy.a308.domain.drawing.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class CreateDrawingTestRequest {

    @NotBlank(message = "분석 결과 요약은 필수입니다.")
    private String result; // AI의 analysis_summary

    @NotBlank(message = "종합 심리 평가는 필수입니다.")
    private String totalEvaluation; // 추가: psychological_report.sections[3].content

    @NotEmpty(message = "그림 정보는 최소 1개 이상 필요합니다.")
    @Size(min = 3, max = 3, message = "그림 정보는 정확히 3개여야 합니다.")
    @Valid
    private List<DrawingImageRequest> imageInfos;
}