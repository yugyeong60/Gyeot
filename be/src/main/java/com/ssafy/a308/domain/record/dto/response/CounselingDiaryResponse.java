package com.ssafy.a308.domain.counseling.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class CounselingDiaryResponse {

    private Long counselingId;
    private String title;
    private LocalDate date;

    private String record;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static CounselingDiaryResponse empty(Long counselingId, String title, LocalDate date) {
        return CounselingDiaryResponse.builder()
                .counselingId(counselingId)
                .title(title)
                .date(date)
                .record(null)
                .createdAt(null)
                .updatedAt(null)
                .build();
    }
}
