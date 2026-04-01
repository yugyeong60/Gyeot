package com.ssafy.a308.domain.counselor.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CounselorInfoRequest {

    private String name;
    private String nickname;
    private String qualificationCode;
}
