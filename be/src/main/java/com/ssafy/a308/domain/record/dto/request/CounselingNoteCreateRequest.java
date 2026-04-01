package com.ssafy.a308.domain.record.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;

import java.util.List;

@Getter
public class CounselingNoteCreateRequest {

    @NotNull(message = "counselingId는 필수입니다.")
    private Long counselingId;

    @Valid
    @NotEmpty(message = "상담 수첩이 최소 1개 이상 필요합니다.")
    @Size(min = 1, max = 10, message = "상담 수첩은 1개 이상, 10개 이하만 작성 가능합니다.")
    private List<Note> notes;

    @Getter
    public static class Note {
        @NotNull(message = "청소년 정보는 필수입니다.")
        private Long youthId;

        private String description; // nullable
    }

}
