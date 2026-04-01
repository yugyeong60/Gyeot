package com.ssafy.a308.domain.counseling.dto.response;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.entity.CounselingStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@AllArgsConstructor
public class CounselingResponse {

    private Long counselingId;
    private String title;
    private String counselorNickname;
    private String url;
    private String category;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private Long limit;
    private Long currentParticipants;
    private CounselingStatus status;

    public static CounselingResponse from(
            Counseling counseling,
            long currentParticipants
    ) {
        LocalTime startTime = counseling.getTime();
        LocalTime endTime = startTime.plusHours(2);

        return new CounselingResponse(
                counseling.getId(),
                counseling.getTitle(),
                counseling.getCounselor().getNickname(),
                counseling.getCounselor().getUrl(),
                counseling.getCategory() != null ? counseling.getCategory().name() : null,
                counseling.getDate(),
                startTime,
                endTime,
                counseling.getLimit(),
                currentParticipants,
                counseling.getStatus()
        );
    }
}
