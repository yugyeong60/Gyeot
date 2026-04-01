package com.ssafy.a308.domain.record.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class CounselingDiaryCreateRequest {

    @Size(max = 5000, message = "소감문은 5000자 이내로 작성해주세요.")
    private String record; // Nullable 가능
}
