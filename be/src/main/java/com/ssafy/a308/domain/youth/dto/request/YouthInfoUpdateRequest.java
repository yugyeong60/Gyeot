package com.ssafy.a308.domain.youth.dto.request;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.ssafy.a308.global.common.enums.Gender;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class YouthInfoUpdateRequest {
    private String nickname;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate birth;
    private Gender gender;
    private WorriedCategory category;
    private Long avatarId;
}
