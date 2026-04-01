package com.ssafy.a308.domain.counseling.dto.response;

import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.counseling.entity.UserCounselingStatus;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor // 6개의 필드를 받는 생성자를 자동으로 생성
@NoArgsConstructor  // JSON 파싱을 위한 기본 생성자
public class ApprovedYouthResponse {

    private Long userCounselingId;
    private Long youthId;
    private String youthNickname;
    private String description;
    private WorriedCategory category;
    private UserCounselingStatus status;

    // [중요] 기존의 인자 없는 수동 생성자 { } 는 반드시 삭제하세요.

    public static ApprovedYouthResponse from(UserCounseling userCounseling) {
        // 필드 6개에 맞춰 순서대로 매핑
        return new ApprovedYouthResponse(
                userCounseling.getId(),
                userCounseling.getYouth().getId(),
                userCounseling.getYouth().getNickname(),
                userCounseling.getDescription(),
                userCounseling.getCategory(),
                userCounseling.getStatus()
        );
    }
}
