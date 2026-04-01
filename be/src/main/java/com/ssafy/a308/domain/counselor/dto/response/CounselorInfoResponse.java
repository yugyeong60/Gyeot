package com.ssafy.a308.domain.counselor.dto.response;

import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class CounselorInfoResponse {

    private Long counselorId;
    private String name;
    private String nickname;
    private String qualificationCode;
    private Boolean verified;
    private String url;

    public static CounselorInfoResponse from(CounselorProfile profile) {
        return CounselorInfoResponse.builder()
                .counselorId(profile.getId())
                .name(profile.getName())
                .nickname(profile.getNickname())
                .qualificationCode(profile.getQualificationCode())
                .verified(profile.getVerified())
                .url(profile.getUrl())
                .build();
    }
}

