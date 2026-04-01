package com.ssafy.a308.domain.counseling.dto.request;

import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ApplyIndividualCounselingRequest {

    private Long youthId;
    private Long counselingId;
    private WorriedCategory category;
    private String description;

}
