package com.ssafy.a308.domain.counseling.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class ApplyGroupCounselingRequest {

    private Long counselingId;
    private String description;

}
