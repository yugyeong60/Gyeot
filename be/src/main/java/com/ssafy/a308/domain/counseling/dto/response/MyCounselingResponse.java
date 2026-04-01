package com.ssafy.a308.domain.counseling.dto.response;

import com.ssafy.a308.domain.counseling.entity.*;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@AllArgsConstructor
public class MyCounselingResponse {

    private Long counselingId;
    private CounselingType type;
    private String counselorNickname;
    private WorriedCategory category;
    private String title;
    private LocalDate date;
    private LocalTime time;
    private CounselingStatus status;
    private UserCounselingStatus userCounselingStatus;
    private String description;

    public static MyCounselingResponse from(UserCounseling userCounseling) {
        Counseling counseling = userCounseling.getCounseling();

        return new MyCounselingResponse(
                counseling.getId(),
                counseling.getType(),
                counseling.getCounselor().getNickname(),
                userCounseling.getCategory() != null
                        ? userCounseling.getCategory()
                        : counseling.getCategory(),
                counseling.getTitle(),
                counseling.getDate(),
                counseling.getTime(),
                counseling.getStatus(),
                userCounseling.getStatus(),
                userCounseling.getDescription()
        );
    }
}
