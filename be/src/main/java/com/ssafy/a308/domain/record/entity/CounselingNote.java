package com.ssafy.a308.domain.record.entity;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** (상담사) 상담 노트 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "counseling_note_tb")
public class CounselingNote extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counseling_note_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "youth_fk", nullable = false)
    private YouthProfile youth;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "counselor_fk", nullable = false)
    private CounselorProfile counselor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "counseling_fk", nullable = false)
    private Counseling counseling;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    public static CounselingNote create(Counseling counseling, YouthProfile youth, CounselorProfile counselor ,String description) {
        CounselingNote note = new CounselingNote();
        note.counseling = counseling;
        note.youth = youth;
        note.counselor = counselor;
        note.description = description;
        return note;
    }

    public void updateDescription(String description) {
        this.description = description;
    }
}
