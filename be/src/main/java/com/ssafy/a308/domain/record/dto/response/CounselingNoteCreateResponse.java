package com.ssafy.a308.domain.record.dto.response;

import com.ssafy.a308.domain.record.entity.CounselingNote;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class CounselingNoteCreateResponse {

    private Long counselingId;
    private LocalDateTime createdAt;
    private List<Note> notes;

    @Getter
    @Builder
    public static class Note {
        private Long youthId;
        private String description;
    }

    public static CounselingNoteCreateResponse from(
            Long counselingId,
            List<CounselingNote> diaries
    ) {
        return CounselingNoteCreateResponse.builder()
                .counselingId(counselingId)
                .createdAt(diaries.get(0).getCreatedAt())
                .notes(
                        diaries.stream()
                                .map(note -> Note.builder()
                                        .youthId(note.getYouth().getId())
                                        .description(note.getDescription())
                                        .build()
                                )
                                .toList()
                )
                .build();
    }
}
