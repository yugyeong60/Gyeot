package com.ssafy.a308.domain.record.dto.response;

import com.ssafy.a308.domain.counseling.entity.CounselingType;
import com.ssafy.a308.domain.record.entity.CounselingNote;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class CounselingNoteDetailResponse {

    private String counselingTitle;     // 상담 제목
    private LocalDate counselingDate;   // 상담 날짜
    private WorriedCategory category;            // 고민 카테고리 (실제 enum 타입으로 교체 권장)
    private CounselingType type;                // 개인/집단 여부 (실제 enum 타입으로 교체 권장)
    private String youthNickname;       // 상담 청소년 닉네임
    private String description;         // 상담 수첩(내용)

    private LocalDateTime createdAt;    // 상담수첩 생성시간
    private LocalDateTime updatedAt;    // 상담수첩 수정시간

    public static CounselingNoteDetailResponse from(CounselingNote note) {
        return CounselingNoteDetailResponse.builder()
                .counselingTitle(note.getCounseling().getTitle())
                .counselingDate(note.getCounseling().getDate())
                .category(note.getCounseling().getCategory())
                .type(note.getCounseling().getType())
                .youthNickname(note.getYouth().getNickname())
                .description(note.getDescription())
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .build();
    }
}
