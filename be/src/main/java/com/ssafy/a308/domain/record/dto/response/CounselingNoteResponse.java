package com.ssafy.a308.domain.record.dto.response;

import com.ssafy.a308.domain.record.entity.CounselingNote;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CounselingNoteResponse {

    private Long noteId;
    private Long youthId;
    private Long counselingId;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static CounselingNoteResponse from(CounselingNote note) {
        return CounselingNoteResponse.builder()
                .noteId(note.getId())
                .youthId(note.getYouth().getId())
                .counselingId(note.getCounseling().getId())
                .description(note.getDescription())
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .build();
    }
}
