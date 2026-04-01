package com.ssafy.a308.domain.youth.dto.request;

import com.ssafy.a308.global.common.enums.Gender;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.Getter;
import lombok.NoArgsConstructor;
import software.amazon.awssdk.annotations.NotNull;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
public class YouthInfoRequest {

    @NotNull
    private Long avatarId;

    private String nickname;
    private Integer age;
    private LocalDate birth;

    private Gender gender;
    private WorriedCategory category;

}
