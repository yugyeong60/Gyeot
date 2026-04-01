package com.ssafy.a308.domain.record.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class CounselingNoteListResponse {

    private Long noteId;           // 상담수첩 id (counseling_note_pk)
    private Long counselingId;     // 상담 id (counseling_id)
    private Long youthId;          // 청소년 id (youth_profile pk)

    private LocalDate date;        // 상담 날짜
    private String youthNickname;  // 청소년 닉네임
    private String counselingTitle;// 상담 제목
}
