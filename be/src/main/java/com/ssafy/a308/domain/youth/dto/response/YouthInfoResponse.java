package com.ssafy.a308.domain.youth.dto.response;

import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.enums.Gender;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Builder
public class YouthInfoResponse {
    private Long youthId;
    private String nickname;
    private Integer age;
    private LocalDate birth;
    private Gender gender;
    private WorriedCategory category;

    private Long avatarId;
    private String avatarName;

    public static YouthInfoResponse fromEntity(YouthProfile youth) {
        Long avatarId = (youth.getAvatar() != null) ? youth.getAvatar().getId() : null;
        String avatarCode = (youth.getAvatar() != null) ? youth.getAvatar().getName() : null;

        return YouthInfoResponse.builder()
                .youthId(youth.getId())
                .nickname(youth.getNickname())
                .age(youth.getAge())
                .birth(youth.getBirth())
                .gender(youth.getGender())
                .category(youth.getCategory())
                .avatarId(avatarId)
                .avatarName(avatarCode)
                .build();
    }
}
