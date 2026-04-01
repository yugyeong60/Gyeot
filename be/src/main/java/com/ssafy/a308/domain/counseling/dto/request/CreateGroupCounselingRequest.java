package com.ssafy.a308.domain.counseling.dto.request;

import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CreateGroupCounselingRequest {

    private Long counselorId;
    private String title;
    private WorriedCategory category;
    private LocalDate date;
    private LocalTime time;
    private Long limit;
}
